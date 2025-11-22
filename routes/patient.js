const express = require('express');
const { requireRole, ROLES } = require('../middleware/roleAuth');
const { admin } = require('../server/firebaseAdmin');
const { encryptObject, decryptObject } = require('../server/cryptoRSA');

const router = express.Router();

// Middleware de autenticación (requerido para todas las rutas)
const { authGuard } = require('../middleware/authGuard');

// Panel del paciente
router.get('/dashboard', authGuard, requireRole(ROLES.PATIENT), (req, res) => {
    res.json({
        message: 'Panel del paciente',
        user: {
            uid: req.user.uid,
            email: req.user.email,
            role: req.userRole,
            permissions: req.userPermissions
        },
        data: {
            nextAppointment: 'N/A', // Implementar lógica real
            medicalHistory: 'N/A',
            currentMedications: 'N/A'
        }
    });
});

// Ver perfil del paciente
router.get('/profile', authGuard, requireRole(ROLES.PATIENT), async (req, res) => {
    try {
        const userDoc = await admin.firestore()
            .collection('users')
            .doc(req.user.uid)
            .get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: 'Perfil no encontrado' });
        }

        const userData = userDoc.data();
        
        // Descifrar datos sensibles antes de devolverlos
        const decryptedUserData = decryptObject(userData);
        
        // Devolver solo los datos que el paciente puede ver
        res.json({
            profile: {
                id: userDoc.id,
                nombre: decryptedUserData.nombre,
                email: decryptedUserData.email,
                edad: decryptedUserData.edad,
                sexo: decryptedUserData.sexo,
                telefono: decryptedUserData.telefono,
                curp: decryptedUserData.curp,
                direccion: decryptedUserData.direccion,
                contactoEmergencia: decryptedUserData.contactoEmergencia,
                createdAt: decryptedUserData.createdAt
            }
        });
    } catch (error) {
        console.error('Error obteniendo perfil:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Actualizar perfil del paciente
router.put('/profile', authGuard, requireRole(ROLES.PATIENT), async (req, res) => {
    try {
        const { nombre, telefono, direccion, contactoEmergencia } = req.body;

        const updateData = {
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        // Solo actualizar campos permitidos
        if (nombre) updateData.nombre = nombre;
        if (telefono) updateData.telefono = telefono;
        if (direccion) updateData.direccion = direccion;
        if (contactoEmergencia) updateData.contactoEmergencia = contactoEmergencia;

        // Cifrar datos sensibles antes de actualizar
        const encryptedUpdateData = encryptObject(updateData);

        await admin.firestore()
            .collection('users')
            .doc(req.user.uid)
            .update(encryptedUpdateData);

        res.json({
            message: 'Perfil actualizado exitosamente',
            updatedFields: Object.keys(updateData).filter(key => key !== 'updatedAt')
        });
    } catch (error) {
        console.error('Error actualizando perfil:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ver expediente médico del paciente
router.get('/medical-record', authGuard, requireRole(ROLES.PATIENT), async (req, res) => {
    try {
        // Buscar expediente médico del paciente
        const medicalRecordsSnapshot = await admin.firestore()
            .collection('medical_records')
            .where('patientId', '==', req.user.uid)
            .orderBy('createdAt', 'desc')
            .get();

        const medicalRecords = [];
        medicalRecordsSnapshot.forEach(doc => {
            const recordData = doc.data();
            // Descifrar datos sensibles del expediente médico
            const decryptedRecord = decryptObject(recordData);
            medicalRecords.push({
                id: doc.id,
                diagnosis: decryptedRecord.diagnosis,
                treatment: decryptedRecord.treatment,
                notes: decryptedRecord.notes,
                medications: decryptedRecord.medications,
                createdAt: decryptedRecord.createdAt,
                doctorId: decryptedRecord.doctorId
            });
        });

        res.json({
            medicalRecords: medicalRecords,
            total: medicalRecords.length
        });
    } catch (error) {
        console.error('Error obteniendo expediente médico:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Solicitar cita médica
router.post('/appointment-request', authGuard, requireRole(ROLES.PATIENT), async (req, res) => {
    try {
        const { doctorId, preferredDate, preferredTime, reason, urgency } = req.body;

        // Validar datos requeridos
        if (!preferredDate || !reason) {
            return res.status(400).json({ 
                error: 'Fecha preferida y motivo son requeridos' 
            });
        }

        // Crear solicitud de cita
        const appointmentRequest = {
            patientId: req.user.uid,
            doctorId: doctorId || null, // Puede ser null para asignación automática
            preferredDate: preferredDate,
            preferredTime: preferredTime,
            reason: reason,
            urgency: urgency || 'normal',
            status: 'pending',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            createdBy: req.user.uid
        };

        // Cifrar datos sensibles (reason) antes de guardar
        const encryptedRequest = encryptObject(appointmentRequest, ['reason']);

        const docRef = await admin.firestore()
            .collection('appointment_requests')
            .add(encryptedRequest);

        res.json({
            message: 'Solicitud de cita enviada exitosamente',
            requestId: docRef.id,
            request: appointmentRequest
        });
    } catch (error) {
        console.error('Error creando solicitud de cita:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ver citas del paciente
router.get('/appointments', authGuard, requireRole(ROLES.PATIENT), async (req, res) => {
    try {
        // Buscar citas del paciente
        const appointmentsSnapshot = await admin.firestore()
            .collection('appointments')
            .where('patientId', '==', req.user.uid)
            .orderBy('appointmentDate', 'desc')
            .get();

        const appointments = [];
        appointmentsSnapshot.forEach(doc => {
            const appointmentData = doc.data();
            // Descifrar datos sensibles (reason, notes)
            const decryptedAppointment = decryptObject(appointmentData, ['reason', 'notes']);
            appointments.push({
                id: doc.id,
                doctorId: decryptedAppointment.doctorId,
                appointmentDate: decryptedAppointment.appointmentDate,
                appointmentTime: decryptedAppointment.appointmentTime,
                status: decryptedAppointment.status,
                reason: decryptedAppointment.reason,
                notes: decryptedAppointment.notes
            });
        });

        res.json({
            appointments: appointments,
            total: appointments.length
        });
    } catch (error) {
        console.error('Error obteniendo citas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;

