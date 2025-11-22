/**
 * Middleware de Autorización Basado en Roles
 * 
 * Proporciona funciones para verificar roles y permisos de usuarios.
 * Los roles y permisos se obtienen desde Firestore.
 */

const { admin } = require('../server/firebaseAdmin');
const { decryptObject } = require('../server/crypto');

// Definición de roles disponibles
const ROLES = {
    ADMIN: 'admin',
    DOCTOR: 'doctor',
    PATIENT: 'patient',
    AUDITOR: 'auditor'
};

// Mapeo de roles a permisos
const ROLE_PERMISSIONS = {
    [ROLES.ADMIN]: [
        'view_system_logs',
        'manage_users',
        'change_user_roles',
        'activate_deactivate_users',
        'view_all_patients',
        'view_all_doctors',
        'view_all_appointments',
        'manage_system_settings'
    ],
    [ROLES.DOCTOR]: [
        'view_assigned_patients',
        'view_patient_medical_records',
        'create_medical_records',
        'update_medical_records',
        'view_appointments',
        'manage_appointments',
        'prescribe_medications'
    ],
    [ROLES.PATIENT]: [
        'view_own_profile',
        'update_own_profile',
        'view_own_medical_records',
        'request_appointments',
        'view_own_appointments'
    ],
    [ROLES.AUDITOR]: [
        'view_system_logs',
        'view_audit_trails',
        'view_user_activity'
    ]
};

/**
 * Obtiene el rol y permisos del usuario desde Firestore
 * 
 * @param {string} uid - ID del usuario
 * @returns {Promise<{role: string, permissions: string[]}>}
 */
async function getUserRoleAndPermissions(uid) {
    try {
        const userDoc = await admin.firestore()
            .collection('users')
            .doc(uid)
            .get();

        if (!userDoc.exists) {
            // Si el usuario no existe en Firestore, asignar rol por defecto
            return {
                role: ROLES.PATIENT,
                permissions: ROLE_PERMISSIONS[ROLES.PATIENT] || []
            };
        }

        const userData = userDoc.data();
        
        // Descifrar datos si están cifrados
        const decryptedData = decryptObject(userData);
        
        // Obtener rol del usuario (por defecto: patient)
        const userRole = decryptedData.role || ROLES.PATIENT;
        
        // Obtener permisos del rol
        const permissions = ROLE_PERMISSIONS[userRole] || [];
        
        // Si el usuario tiene permisos personalizados, combinarlos
        const customPermissions = decryptedData.permissions || [];
        const allPermissions = [...new Set([...permissions, ...customPermissions])];
        
        return {
            role: userRole,
            permissions: allPermissions
        };
    } catch (error) {
        console.error('Error obteniendo rol del usuario:', error);
        // En caso de error, retornar rol por defecto
        return {
            role: ROLES.PATIENT,
            permissions: ROLE_PERMISSIONS[ROLES.PATIENT] || []
        };
    }
}

/**
 * Middleware para verificar que el usuario tenga un rol específico
 * 
 * @param {string} requiredRole - Rol requerido
 * @returns {Function} Middleware de Express
 */
function requireRole(requiredRole) {
    return async (req, res, next) => {
        try {
            // Verificar que el usuario esté autenticado (authGuard ya debe haberlo verificado)
            if (!req.user || !req.user.uid) {
                return res.status(401).json({ 
                    error: 'No autenticado',
                    message: 'Debe iniciar sesión para acceder a este recurso'
                });
            }

            // Obtener rol y permisos del usuario
            const { role, permissions } = await getUserRoleAndPermissions(req.user.uid);
            
            // Verificar que el usuario tenga el rol requerido
            if (role !== requiredRole) {
                return res.status(403).json({ 
                    error: 'Acceso denegado',
                    message: `Se requiere rol: ${requiredRole}. Tu rol actual: ${role}`,
                    requiredRole: requiredRole,
                    currentRole: role
                });
            }

            // Establecer rol y permisos en el request para uso posterior
            req.userRole = role;
            req.userPermissions = permissions;
            
            next();
        } catch (error) {
            console.error('Error verificando rol:', error);
            return res.status(500).json({ 
                error: 'Error interno del servidor',
                message: 'Error al verificar permisos'
            });
        }
    };
}

/**
 * Middleware para verificar que el usuario tenga un permiso específico
 * 
 * @param {string} requiredPermission - Permiso requerido
 * @returns {Function} Middleware de Express
 */
function requirePermission(requiredPermission) {
    return async (req, res, next) => {
        try {
            // Verificar que el usuario esté autenticado
            if (!req.user || !req.user.uid) {
                return res.status(401).json({ 
                    error: 'No autenticado',
                    message: 'Debe iniciar sesión para acceder a este recurso'
                });
            }

            // Obtener rol y permisos del usuario
            const { role, permissions } = await getUserRoleAndPermissions(req.user.uid);
            
            // Verificar que el usuario tenga el permiso requerido
            if (!permissions.includes(requiredPermission)) {
                return res.status(403).json({ 
                    error: 'Acceso denegado',
                    message: `Se requiere permiso: ${requiredPermission}`,
                    requiredPermission: requiredPermission,
                    currentRole: role,
                    currentPermissions: permissions
                });
            }

            // Establecer rol y permisos en el request para uso posterior
            req.userRole = role;
            req.userPermissions = permissions;
            
            next();
        } catch (error) {
            console.error('Error verificando permiso:', error);
            return res.status(500).json({ 
                error: 'Error interno del servidor',
                message: 'Error al verificar permisos'
            });
        }
    };
}

module.exports = {
    ROLES,
    ROLE_PERMISSIONS,
    requireRole,
    requirePermission,
    getUserRoleAndPermissions
};

