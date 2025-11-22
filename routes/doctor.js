const express = require('express');
const { requireRole, requirePermission, ROLES } = require('../middleware/roleAuth');
const { admin } = require('../server/firebaseAdmin');
const { encryptObject, decryptObject } = require('../server/cryptoRSA');

const router = express.Router();

// Middleware de autenticación (requerido para todas las rutas)
const { authGuard } = require('../middleware/authGuard');

// Panel del doctor
router.get('/dashboard', authGuard, requireRole(ROLES.DOCTOR), (req, res) => {
    res.json({
        message: 'Panel del doctor',
        user: {
            uid: req.user.uid,
            email: req.user.email,
            role: req.userRole,
            permissions: req.userPermissions
        },
        data: {
            assignedPatients: 'N/A', // Implementar conteo real
            pendingAppointments: 'N/A',
            todayAppointments: 'N/A'
        }
    });
});

// Ver pacientes asignados
router.get('/patients', authGuard, requireRole(ROLES.DOCTOR), async (req, res) => {
    try {
        // En una implementación real, aquí buscarías pacientes asignados al doctor
        // Por ahora, mostramos todos los pacientes (en producción esto sería restringido)
        const patientsSnapshot = await admin.firestore()
            .collection('users')
            .where('role', '==', 'patient')
            .where('isActive', '==', true)
            .get();

        const patients = [];
        patientsSnapshot.forEach(doc => {
            const patientData = doc.data();
            // Descifrar datos sensibles antes de mostrar
            const decryptedPatient = decryptObject(patientData);
            patients.push({
                id: doc.id,
                nombre: decryptedPatient.nombre,
                email: decryptedPatient.email,
                edad: decryptedPatient.edad,
                sexo: decryptedPatient.sexo,
                telefono: decryptedPatient.telefono,
                curp: decryptedPatient.curp
            });
        });

        res.json({
            patients: patients,
            total: patients.length
        });
    } catch (error) {
        console.error('Error obteniendo pacientes:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ver expediente médico de un paciente específico
router.get('/patients/:patientId/medical-record', authGuard, requireRole(ROLES.DOCTOR), async (req, res) => {
    try {
        const { patientId } = req.params;

        // Verificar que el paciente existe
        const patientDoc = await admin.firestore()
            .collection('users')
            .doc(patientId)
            .get();

        if (!patientDoc.exists) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }

        const patientData = patientDoc.data();
        
        // Descifrar datos sensibles del paciente
        const decryptedPatient = decryptObject(patientData);
        
        // En una implementación real, aquí buscarías el expediente médico
        // Por ahora, devolvemos los datos básicos del paciente
        res.json({
            patient: {
                id: patientDoc.id,
                nombre: decryptedPatient.nombre,
                edad: decryptedPatient.edad,
                sexo: decryptedPatient.sexo,
                curp: decryptedPatient.curp,
                contactoEmergencia: decryptedPatient.contactoEmergencia
            },
            medicalRecord: {
                // Aquí irían los datos del expediente médico real
                allergies: [],
                medications: [],
                diagnoses: [],
                treatments: [],
                lastVisit: null
            }
        });
    } catch (error) {
        console.error('Error obteniendo expediente médico:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Crear nueva entrada en expediente médico
router.post('/patients/:patientId/medical-record', authGuard, requireRole(ROLES.DOCTOR), async (req, res) => {
    try {
        const { patientId } = req.params;
        const { diagnosis, treatment, notes, medications } = req.body;

        // Validar datos requeridos
        if (!diagnosis || !treatment) {
            return res.status(400).json({ 
                error: 'Diagnóstico y tratamiento son requeridos' 
            });
        }

        // Crear entrada en el expediente médico
        const medicalEntry = {
            patientId: patientId,
            doctorId: req.user.uid,
            diagnosis: diagnosis,
            treatment: treatment,
            notes: notes || '',
            medications: medications || [],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            createdBy: req.user.uid
        };

        // Cifrar datos sensibles médicos antes de guardar
        const encryptedMedicalEntry = encryptObject(medicalEntry, [
            'diagnosis', 'treatment', 'notes', 'medications'
        ]);

        const docRef = await admin.firestore()
            .collection('medical_records')
            .add(encryptedMedicalEntry);

        res.json({
            message: 'Entrada médica creada exitosamente',
            entryId: docRef.id,
            entry: medicalEntry
        });
    } catch (error) {
        console.error('Error creando entrada médica:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ver citas del doctor
router.get('/appointments', authGuard, requireRole(ROLES.DOCTOR), async (req, res) => {
    try {
        // En una implementación real, aquí buscarías las citas del doctor
        res.json({
            appointments: [
                // Datos de ejemplo
                {
                    id: '1',
                    patientName: 'Juan Pérez',
                    date: '2024-01-15',
                    time: '10:00',
                    status: 'scheduled',
                    type: 'Consulta general'
                }
            ],
            total: 1
        });
    } catch (error) {
        console.error('Error obteniendo citas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;

