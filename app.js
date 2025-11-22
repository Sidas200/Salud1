const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const morgan = require("morgan");
const fs = require("fs");
require("dotenv").config();
const { admin } = require("./server/firebaseAdmin");
// Usar cifrado asimétrico RSA
const { encryptObject, decryptObject, encryptEmailForLogs } = require("./server/cryptoRSA");

// Importar rutas
const registerRoutes = require("./routes/register");
const adminRoutes = require("./routes/admin");
const doctorRoutes = require("./routes/doctor");
const patientRoutes = require("./routes/patient");
const testEncryptionRoutes = require("./routes/test-encryption");

const app = express();

// Configuración de seguridad con Helmet
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://www.gstatic.com", "https://cdn.tailwindcss.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https://identitytoolkit.googleapis.com", "https://securetoken.googleapis.com"]
        }
    },
    crossOriginEmbedderPolicy: false
}));

// Logging de seguridad (adaptado para Vercel)
let securityLogStream, accessLogStream;

// Solo crear archivos de log en desarrollo
if (process.env.NODE_ENV !== 'production') {
    // Crear directorio de logs si no existe
    if (!fs.existsSync(path.join(__dirname, 'logs'))) {
        fs.mkdirSync(path.join(__dirname, 'logs'));
    }
    
    securityLogStream = fs.createWriteStream(path.join(__dirname, 'logs', 'security.log'), { flags: 'a' });
    accessLogStream = fs.createWriteStream(path.join(__dirname, 'logs', 'access.log'), { flags: 'a' });
    
    // Morgan para logging de acceso
    app.use(morgan('combined', { stream: accessLogStream }));
} else {
    // En producción (Vercel), usar console.log
    app.use(morgan('combined'));
}

// Rate limiting general
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo 100 requests por IP en 15 minutos
    message: {
        error: "Demasiadas solicitudes desde esta IP, intenta de nuevo en 15 minutos.",
        retryAfter: "15 minutos"
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiting para login (más estricto)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // máximo 5 intentos de login por IP en 15 minutos
    message: {
        error: "Demasiados intentos de login. Intenta de nuevo en 15 minutos.",
        retryAfter: "15 minutos"
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // No contar requests exitosos
});

// Rate limiting para registro
const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 3, // máximo 3 registros por IP en 1 hora
    message: {
        error: "Demasiados intentos de registro. Intenta de nuevo en 1 hora.",
        retryAfter: "1 hora"
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(generalLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Configurar rutas
app.use("/", registerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/test-encryption", testEncryptionRoutes);

// Función de logging de seguridad (adaptada para Vercel)
function logSecurityEvent(event, details, req) {
    const timestamp = new Date().toISOString();
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || 'Unknown';
    const logEntry = {
        timestamp,
        event,
        ip,
        userAgent,
        details
    };
    
    // En producción (Vercel), usar console.log
    if (process.env.NODE_ENV === 'production') {
        console.log(`[SECURITY] ${event}:`, JSON.stringify(logEntry));
    } else {
        // En desarrollo, escribir a archivo
        if (securityLogStream) {
            securityLogStream.write(JSON.stringify(logEntry) + '\n');
        }
        console.log(`[SECURITY] ${event}: ${JSON.stringify(details)}`);
    }
}

// Intercambia el ID token por una cookie de sesión (HttpOnly, Secure)
app.post("/sessionLogin", loginLimiter, async (req, res) => {
    try {
        const { idToken, userData } = req.body;
        if (!idToken) {
            logSecurityEvent('LOGIN_FAILED', { reason: 'Missing idToken' }, req);
            return res.status(400).send("idToken requerido");
        }

        // Verificar el token y obtener información del usuario
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const uid = decodedToken.uid;
        
        // Cifrar email en logs para proteger privacidad
        const encryptedEmail = decodedToken.email ? encryptEmailForLogs(decodedToken.email) : null;
        logSecurityEvent('LOGIN_SUCCESS', { uid, email: encryptedEmail }, req);

        // Si hay datos adicionales del usuario, actualizarlos en Firestore
        if (userData) {
            try {
                // Preparar datos para actualizar
                const updateData = {
                    ...userData,
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
                };
                
                // Cifrar datos sensibles antes de guardar en Firestore
                const encryptedUserData = encryptObject(updateData);
                
                // Usar merge para no sobrescribir datos existentes
                await admin.firestore().collection('users').doc(uid).set(encryptedUserData, { merge: true });
                console.log(`✅ Datos del usuario ${uid} actualizados en Firestore (cifrados)`);
            } catch (firestoreError) {
                console.error("❌ Error actualizando datos en Firestore:", firestoreError);
                
                // Si es error de API no habilitada, mostrar mensaje específico
                if (firestoreError.code === 7 || firestoreError.code === 'PERMISSION_DENIED') {
                    console.warn("⚠️  Firestore API no está habilitada o no tienes permisos.");
                    console.warn("💡 Para habilitar Firestore, visita: https://console.developers.google.com/apis/api/firestore.googleapis.com/overview");
                } else {
                    console.error("Error inesperado en Firestore:", firestoreError.message);
                }
                // No fallar el login si hay error en Firestore
            }
        }

        // Duración de la cookie
        const expiresIn = Number(process.env.SESSION_COOKIE_DAYS || 5) * 24 * 60 * 60 * 1000;

        const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

        const isProd = process.env.NODE_ENV === "production";
        res.cookie("__session", sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
            secure: isProd,      // TRUE en producción (HTTPS)
            sameSite: "lax",
            path: "/",
        });

        return res.sendStatus(200);
    } catch (err) {
        console.error(err);
        logSecurityEvent('LOGIN_FAILED', { 
            reason: 'Token verification failed', 
            error: err.message 
        }, req);
        return res.status(401).send("No autorizado");
    }
});

// Limpiar cookie de sesión
app.post("/sessionLogout", (req, res) => {
    logSecurityEvent('LOGOUT', { }, req);
    res.clearCookie("__session", { httpOnly: true, sameSite: "lax", path: "/" });
    return res.sendStatus(200);
});

// Middleware de protección (importado desde middleware/authGuard.js)
const { authGuard } = require('./middleware/authGuard');

// Ruta protegida de ejemplo
app.get("/api/privado", authGuard, (req, res) => {
    res.json({ ok: true, uid: req.user.uid, email: req.user.email || null });
});

// Ruta de registro con rate limiting
app.post("/sessionSignup", signupLimiter, async (req, res) => {
    try {
        const { idToken, userData } = req.body;
        if (!idToken) {
            logSecurityEvent('SIGNUP_FAILED', { reason: 'Missing idToken' }, req);
            return res.status(400).send("idToken requerido");
        }

        // Verificar el token y obtener información del usuario
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const uid = decodedToken.uid;
        
        // Logging para diagnóstico
        console.log(`[Signup] Usuario ${uid} registrándose`);
        console.log(`[Signup] userData recibido:`, userData ? 'Sí' : 'No');
        if (userData) {
            console.log(`[Signup] Campos en userData:`, Object.keys(userData).join(', '));
        }
        
        // Cifrar email en logs para proteger privacidad
        const encryptedEmail = decodedToken.email ? encryptEmailForLogs(decodedToken.email) : null;
        logSecurityEvent('SIGNUP_SUCCESS', { uid, email: encryptedEmail }, req);

        // Guardar datos del usuario en Firestore (siempre, incluso si no hay userData)
        try {
            // Preparar datos básicos del usuario
            const userDataToSave = userData || {};
            
            // Asegurar que siempre tengamos al menos el email y UID
            const baseUserData = {
                uid: uid,
                email: decodedToken.email || userDataToSave.email || null,
                role: userDataToSave.role || 'patient',
                isActive: userDataToSave.isActive !== undefined ? userDataToSave.isActive : true,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            };
            
            // Combinar con los datos adicionales del usuario
            const allUserData = {
                ...baseUserData,
                ...userDataToSave
            };
            
            // Cifrar datos sensibles antes de guardar en Firestore
            const encryptedUserData = encryptObject(allUserData);
            
            console.log(`[Firestore] Intentando guardar datos del usuario ${uid}...`);
            console.log(`[Firestore] Datos a guardar:`, Object.keys(allUserData).join(', '));
            
            await admin.firestore().collection('users').doc(uid).set(encryptedUserData);
            
            console.log(`✅ Datos del usuario ${uid} guardados exitosamente en Firestore (cifrados)`);
            logSecurityEvent('FIRESTORE_SUCCESS', { 
                uid, 
                campos: Object.keys(allUserData).length 
            }, req);
        } catch (firestoreError) {
            console.error("❌ Error guardando datos en Firestore:", firestoreError);
            console.error("Error completo:", JSON.stringify(firestoreError, null, 2));
            
            // Si es error de API no habilitada, mostrar mensaje específico
            if (firestoreError.code === 7 || firestoreError.code === 'PERMISSION_DENIED') {
                console.error("⚠️  Firestore API no está habilitada o no tienes permisos.");
                console.error("💡 Para habilitar Firestore, visita: https://console.developers.google.com/apis/api/firestore.googleapis.com/overview");
                console.error("💡 Verifica que tu service account tenga permisos de escritura en Firestore");
            } else if (firestoreError.code === 8 || firestoreError.code === 'RESOURCE_EXHAUSTED') {
                console.error("⚠️  Límite de cuota de Firestore excedido.");
            } else if (firestoreError.code === 16 || firestoreError.code === 'UNAUTHENTICATED') {
                console.error("⚠️  Error de autenticación con Firestore. Verifica tus credenciales.");
            }
            
            logSecurityEvent('FIRESTORE_ERROR', { 
                uid, 
                error: firestoreError.message,
                code: firestoreError.code,
                details: firestoreError.details
            }, req);
            
            // No fallar el registro si hay error en Firestore, pero loguear el error
            console.warn("⚠️  El registro continuó a pesar del error en Firestore. El usuario fue creado pero los datos no se guardaron.");
        }

        // Duración de la cookie
        const expiresIn = Number(process.env.SESSION_COOKIE_DAYS || 5) * 24 * 60 * 60 * 1000;
        const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

        const isProd = process.env.NODE_ENV === "production";
        res.cookie("__session", sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
            secure: isProd,
            sameSite: "lax",
            path: "/",
        });

        return res.sendStatus(200);
    } catch (err) {
        console.error(err);
        logSecurityEvent('SIGNUP_FAILED', { 
            reason: 'Token verification failed', 
            error: err.message 
        }, req);
        return res.status(401).send("No autorizado");
    }
});

// Tu "panel" protegido (puedes servir una vista o HTML estático)
app.get("/panel", authGuard, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "panel.html"));
});

// Servidor
module.exports = { app, authGuard };
