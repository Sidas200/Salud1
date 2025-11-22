/**
 * Script de Diagnóstico de Firestore
 * 
 * Este script verifica la conexión y permisos de Firestore
 */

require('dotenv').config();
const { admin } = require('./server/firebaseAdmin');
const { encryptObject, decryptObject } = require('./server/cryptoRSA');

console.log('\n🔍 ========================================');
console.log('   DIAGNÓSTICO DE FIRESTORE');
console.log('========================================\n');

async function testFirestore() {
    try {
        console.log('1️⃣ Verificando inicialización de Firebase Admin...');
        if (!admin.apps.length) {
            console.error('❌ Firebase Admin no está inicializado');
            return;
        }
        console.log('✅ Firebase Admin está inicializado\n');

        console.log('2️⃣ Verificando conexión con Firestore...');
        const db = admin.firestore();
        console.log('✅ Firestore client creado\n');

        console.log('3️⃣ Intentando escribir en Firestore...');
        const testDoc = {
            test: true,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            message: 'Prueba de conexión',
            createdAt: new Date()
        };

        const testRef = db.collection('_test').doc('connection_test');
        await testRef.set(testDoc);
        console.log('✅ Escritura exitosa en Firestore\n');

        console.log('4️⃣ Intentando leer de Firestore...');
        const testDocRead = await testRef.get();
        if (testDocRead.exists) {
            console.log('✅ Lectura exitosa de Firestore');
            console.log('   Datos leídos:', testDocRead.data());
        } else {
            console.error('❌ No se pudo leer el documento de prueba');
        }
        console.log('');

        console.log('5️⃣ Limpiando documento de prueba...');
        await testRef.delete();
        console.log('✅ Documento de prueba eliminado\n');

        console.log('6️⃣ Probando cifrado y guardado...');
        const testUserData = {
            nombre: 'Test User',
            email: 'test@example.com',
            telefono: '5551234567',
            edad: 30
        };

        const encryptedData = encryptObject(testUserData);
        console.log('✅ Datos cifrados correctamente');
        console.log('   Email cifrado:', encryptedData.email.substring(0, 50) + '...');

        const testUserRef = db.collection('users').doc('test_user_' + Date.now());
        await testUserRef.set({
            ...encryptedData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log('✅ Datos cifrados guardados en Firestore\n');

        console.log('7️⃣ Probando lectura y descifrado...');
        const testUserDoc = await testUserRef.get();
        if (testUserDoc.exists) {
            const userData = testUserDoc.data();
            const decryptedData = decryptObject(userData);
            console.log('✅ Datos descifrados correctamente');
            console.log('   Email descifrado:', decryptedData.email);
            
            if (decryptedData.email === testUserData.email) {
                console.log('✅ El cifrado/descifrado funciona correctamente\n');
            } else {
                console.error('❌ Error: El email descifrado no coincide\n');
            }
        }

        console.log('8️⃣ Limpiando datos de prueba...');
        await testUserRef.delete();
        console.log('✅ Datos de prueba eliminados\n');

        console.log('📊 Resumen:');
        console.log('   ✅ Firestore está funcionando correctamente');
        console.log('   ✅ Los permisos de escritura están configurados');
        console.log('   ✅ El cifrado funciona correctamente');
        console.log('   ✅ Los datos se pueden leer y descifrar\n');

    } catch (error) {
        console.error('\n❌ Error en el diagnóstico:');
        console.error('   Mensaje:', error.message);
        console.error('   Código:', error.code);
        console.error('   Detalles:', error.details || 'N/A');
        console.error('\n');

        if (error.code === 7 || error.code === 'PERMISSION_DENIED') {
            console.error('⚠️  Problema: Firestore API no está habilitada o no tienes permisos');
            console.error('💡 Solución:');
            console.error('   1. Ve a: https://console.developers.google.com/apis/api/firestore.googleapis.com/overview');
            console.error('   2. Habilita la API de Firestore para tu proyecto');
            console.error('   3. Verifica que tu service account tenga permisos de escritura\n');
        } else if (error.code === 8 || error.code === 'RESOURCE_EXHAUSTED') {
            console.error('⚠️  Problema: Límite de cuota de Firestore excedido');
            console.error('💡 Solución: Revisa tu plan de Firebase y las cuotas\n');
        } else if (error.code === 16 || error.code === 'UNAUTHENTICATED') {
            console.error('⚠️  Problema: Error de autenticación con Firestore');
            console.error('💡 Solución:');
            console.error('   1. Verifica tus credenciales de Firebase');
            console.error('   2. Verifica que el archivo service-account.json esté correcto');
            console.error('   3. Verifica las variables de entorno si estás en producción\n');
        } else {
            console.error('⚠️  Problema desconocido');
            console.error('💡 Revisa los logs completos arriba para más detalles\n');
        }

        process.exit(1);
    }
}

// Ejecutar diagnóstico
testFirestore()
    .then(() => {
        console.log('✅ Diagnóstico completado exitosamente\n');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Error fatal en diagnóstico:', error);
        process.exit(1);
    });

