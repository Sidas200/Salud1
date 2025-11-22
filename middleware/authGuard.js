/**
 * Middleware de Autenticación
 * 
 * Verifica que el usuario tenga una sesión válida mediante cookies HttpOnly.
 */

const { admin } = require('../server/firebaseAdmin');

// Función de logging de seguridad (importada desde app.js si está disponible)
// Si no está disponible, usamos una versión simple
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
        console.log(`[SECURITY] ${event}: ${JSON.stringify(details)}`);
    }
}

/**
 * Middleware de protección de rutas
 * Verifica que el usuario tenga una sesión válida
 * 
 * @param {Request} req - Request de Express
 * @param {Response} res - Response de Express
 * @param {Function} next - Función next de Express
 */
async function authGuard(req, res, next) {
    const sessionCookie = req.cookies.__session || "";
    
    if (!sessionCookie) {
        logSecurityEvent('AUTH_FAILED', { 
            reason: 'Missing session cookie'
        }, req);
        return res.status(401).json({ 
            error: 'No autorizado',
            message: 'Debe iniciar sesión para acceder a este recurso'
        });
    }
    
    try {
        const decoded = await admin.auth().verifySessionCookie(sessionCookie, true);
        req.user = decoded;
        logSecurityEvent('AUTH_SUCCESS', { uid: decoded.uid }, req);
        next();
    } catch (err) {
        logSecurityEvent('AUTH_FAILED', { 
            reason: 'Invalid session cookie',
            error: err.message 
        }, req);
        return res.status(401).json({ 
            error: 'No autorizado',
            message: 'Sesión inválida o expirada. Por favor, inicie sesión nuevamente.'
        });
    }
}

module.exports = { authGuard };

