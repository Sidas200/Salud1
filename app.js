const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const { admin } = require("./server/firebaseAdmin");

// Importar rutas
const registerRoutes = require("./routes/register");

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Configurar rutas
app.use("/", registerRoutes);

// Intercambia el ID token por una cookie de sesión (HttpOnly, Secure)
app.post("/sessionLogin", async (req, res) => {
    try {
        const { idToken, userData } = req.body;
        if (!idToken) return res.status(400).send("idToken requerido");

        // Verificar el token y obtener información del usuario
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Si hay datos adicionales del usuario, guardarlos en Firestore
        if (userData) {
            try {
                await admin.firestore().collection('users').doc(uid).set({
                    ...userData,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
                });
                console.log(`Datos del usuario ${uid} guardados en Firestore`);
            } catch (firestoreError) {
                console.error("Error guardando datos en Firestore:", firestoreError);
                
                // Si es error de API no habilitada, mostrar mensaje específico
                if (firestoreError.code === 7 && firestoreError.details?.includes('SERVICE_DISABLED')) {
                    console.warn("⚠️  Firestore API no está habilitada. Los datos del usuario no se guardaron.");
                    console.warn("💡 Para habilitar Firestore, visita: https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=salud-eebfe");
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
        return res.status(401).send("No autorizado");
    }
});

// Limpiar cookie de sesión
app.post("/sessionLogout", (req, res) => {
    res.clearCookie("__session", { httpOnly: true, sameSite: "lax", path: "/" });
    return res.sendStatus(200);
});

// Middleware de protección
async function authGuard(req, res, next) {
    const sessionCookie = req.cookies.__session || "";
    try {
        const decoded = await admin.auth().verifySessionCookie(sessionCookie, true);
        req.user = decoded;
        next();
    } catch {
        res.status(401).send("No autorizado");
    }
}

// Ruta protegida de ejemplo
app.get("/api/privado", authGuard, (req, res) => {
    res.json({ ok: true, uid: req.user.uid, email: req.user.email || null });
});

// Tu “panel” protegido (puedes servir una vista o HTML estático)
app.get("/panel", authGuard, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "panel.html"));
});

// Servidor
module.exports = app;
