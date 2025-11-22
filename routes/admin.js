const express = require('express');
const { requireRole, requirePermission, ROLES } = require('../middleware/roleAuth');
const { admin } = require('../server/firebaseAdmin');
const { decryptObject, encryptEmailForLogs } = require('../server/cryptoRSA');

const router = express.Router();

// Middleware de autenticación (requerido para todas las rutas)
const { authGuard } = require('../middleware/authGuard');

// Ruta solo para administradores
router.get('/dashboard', authGuard, requireRole(ROLES.ADMIN), (req, res) => {
    res.json({
        message: 'Panel de administración',
        user: {
            uid: req.user.uid,
            email: req.user.email,
            role: req.userRole,
            permissions: req.userPermissions
        },
        data: {
            totalUsers: 'N/A', // Implementar conteo real
            activeUsers: 'N/A',
            systemStatus: 'Operativo'
        }
    });
});

// Listar todos los usuarios (solo administradores)
router.get('/users', authGuard, requireRole(ROLES.ADMIN), async (req, res) => {
    try {
        const usersSnapshot = await admin.firestore()
            .collection('users')
            .get();

        const users = [];
        usersSnapshot.forEach(doc => {
            const userData = doc.data();
            // Descifrar datos sensibles (email, nombre) antes de mostrar
            const decryptedUser = decryptObject(userData, ['email', 'nombre']);
            users.push({
                id: doc.id,
                nombre: decryptedUser.nombre,
                email: decryptedUser.email,
                role: decryptedUser.role || 'patient',
                isActive: decryptedUser.isActive !== false,
                createdAt: decryptedUser.createdAt
            });
        });

        res.json({
            users: users,
            total: users.length
        });
    } catch (error) {
        console.error('Error obteniendo usuarios:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Cambiar rol de usuario (solo administradores)
router.put('/users/:userId/role', authGuard, requireRole(ROLES.ADMIN), async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        // Validar rol
        const validRoles = Object.values(ROLES);
        if (!validRoles.includes(role)) {
            return res.status(400).json({ 
                error: 'Rol inválido',
                validRoles: validRoles
            });
        }

        // Actualizar rol en Firestore
        await admin.firestore()
            .collection('users')
            .doc(userId)
            .update({
                role: role,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

        res.json({
            message: 'Rol actualizado exitosamente',
            userId: userId,
            newRole: role
        });
    } catch (error) {
        console.error('Error actualizando rol:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Activar/desactivar usuario (solo administradores)
router.put('/users/:userId/status', authGuard, requireRole(ROLES.ADMIN), async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        await admin.firestore()
            .collection('users')
            .doc(userId)
            .update({
                isActive: isActive,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

        res.json({
            message: `Usuario ${isActive ? 'activado' : 'desactivado'} exitosamente`,
            userId: userId,
            isActive: isActive
        });
    } catch (error) {
        console.error('Error actualizando estado de usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ver logs del sistema (solo administradores y auditores)
router.get('/logs', authGuard, requirePermission('view_system_logs'), (req, res) => {
    res.json({
        message: 'Logs del sistema',
        logs: [
            // Aquí implementarías la lógica para obtener logs reales
            {
                timestamp: new Date().toISOString(),
                level: 'INFO',
                message: 'Sistema iniciado correctamente',
                user: req.user.uid
            }
        ]
    });
});

module.exports = router;

