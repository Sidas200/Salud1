/**
 * Ruta de Prueba de Cifrado
 * 
 * Esta ruta permite verificar que el cifrado funciona correctamente
 * mostrando datos antes y después del cifrado/descifrado.
 */

const express = require('express');
const { encrypt, decrypt, encryptObject, decryptObject } = require('../server/cryptoRSA');
const { admin } = require('../server/firebaseAdmin');

const router = express.Router();

// Ruta GET: Mostrar ejemplo de cifrado/descifrado
router.get('/example', (req, res) => {
    try {
        // Datos de ejemplo
        const datosOriginales = {
            nombre: "Juan Pérez",
            email: "juan.perez@example.com",
            telefono: "5551234567",
            curp: "PEGJ800101HDFRRN01",
            direccion: "Calle Principal 123",
            edad: 30,
            role: "patient"
        };

        // Cifrar los datos
        const datosCifrados = encryptObject(datosOriginales);

        // Descifrar los datos
        const datosDescifrados = decryptObject(datosCifrados);

        // Verificar que coinciden
        const coinciden = 
            datosOriginales.email === datosDescifrados.email &&
            datosOriginales.telefono === datosDescifrados.telefono &&
            datosOriginales.curp === datosDescifrados.curp;

        res.json({
            success: true,
            verificacion: {
                coinciden: coinciden,
                mensaje: coinciden 
                    ? "✅ El cifrado funciona correctamente" 
                    : "❌ Error: Los datos no coinciden después del descifrado"
            },
            datos: {
                originales: datosOriginales,
                cifrados: {
                    email: datosCifrados.email,
                    telefono: datosCifrados.telefono,
                    curp: datosCifrados.curp,
                    direccion: datosCifrados.direccion,
                    // Mostrar que algunos campos no están cifrados
                    nombre: datosCifrados.nombre,
                    edad: datosCifrados.edad,
                    role: datosCifrados.role
                },
                descifrados: datosDescifrados
            },
            formato_cifrado: {
                ejemplo: datosCifrados.email,
                formato: "IV:TAG:ENCRYPTED_DATA",
                partes: datosCifrados.email.split(':').length,
                explicacion: "Los datos cifrados tienen formato: IV (vector inicial) : TAG (autenticación) : DATOS_CIFRADOS"
            }
        });
    } catch (error) {
        console.error('Error en prueba de cifrado:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Ruta POST: Cifrar datos personalizados
router.post('/encrypt', (req, res) => {
    try {
        const { data } = req.body;
        
        if (!data || typeof data !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'Se requiere un objeto "data" en el body'
            });
        }

        const datosCifrados = encryptObject(data);

        res.json({
            success: true,
            datos_originales: data,
            datos_cifrados: datosCifrados,
            campos_cifrados: Object.keys(datosCifrados).filter(key => {
                const original = data[key];
                const cifrado = datosCifrados[key];
                return typeof original === 'string' && 
                       typeof cifrado === 'string' && 
                       original !== cifrado &&
                       cifrado.includes(':');
            })
        });
    } catch (error) {
        console.error('Error cifrando datos:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Ruta POST: Descifrar datos
router.post('/decrypt', (req, res) => {
    try {
        const { data } = req.body;
        
        if (!data || typeof data !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'Se requiere un objeto "data" en el body'
            });
        }

        const datosDescifrados = decryptObject(data);

        res.json({
            success: true,
            datos_cifrados: data,
            datos_descifrados: datosDescifrados,
            campos_descifrados: Object.keys(datosDescifrados).filter(key => {
                const cifrado = data[key];
                const descifrado = datosDescifrados[key];
                return typeof cifrado === 'string' && 
                       typeof descifrado === 'string' && 
                       cifrado !== descifrado &&
                       cifrado.includes(':');
            })
        });
    } catch (error) {
        console.error('Error descifrando datos:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Ruta GET: Verificar datos en Firestore (requiere autenticación)
router.get('/verify-firestore', async (req, res) => {
    try {
        // Obtener un usuario de ejemplo de Firestore
        const usersSnapshot = await admin.firestore()
            .collection('users')
            .limit(1)
            .get();

        if (usersSnapshot.empty) {
            return res.json({
                success: true,
                mensaje: "No hay usuarios en Firestore para verificar",
                datos: null,
                instrucciones: "Registra un usuario primero para ver los datos cifrados en Firestore"
            });
        }

        const userDoc = usersSnapshot.docs[0];
        const datosCifrados = userDoc.data();

        // Intentar descifrar los datos
        const datosDescifrados = decryptObject(datosCifrados);

        // Identificar qué campos están cifrados
        const camposCifrados = {};
        const camposDescifrados = {};
        
        for (const [key, value] of Object.entries(datosCifrados)) {
            if (typeof value === 'string' && value.includes(':')) {
                const partes = value.split(':');
                if (partes.length === 3) {
                    camposCifrados[key] = value.substring(0, 50) + '...';
                    camposDescifrados[key] = datosDescifrados[key];
                }
            }
        }

        res.json({
            success: true,
            usuario_id: userDoc.id,
            datos_en_firestore: {
                cifrados: datosCifrados,
                campos_cifrados: camposCifrados
            },
            datos_descifrados: datosDescifrados,
            verificacion: {
                hay_datos_cifrados: Object.keys(camposCifrados).length > 0,
                mensaje: Object.keys(camposCifrados).length > 0
                    ? `✅ Se encontraron ${Object.keys(camposCifrados).length} campos cifrados en Firestore`
                    : "⚠️ No se encontraron campos cifrados (puede ser un usuario antiguo)"
            }
        });
    } catch (error) {
        console.error('Error verificando Firestore:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Ruta GET: Prueba completa de cifrado
router.get('/full-test', (req, res) => {
    try {
        const resultados = {
            pruebas: [],
            resumen: {
                total: 0,
                exitosas: 0,
                fallidas: 0
            }
        };

        // Prueba 1: Cifrado simple
        try {
            const texto = "Información sensible";
            const cifrado = encrypt(texto);
            const descifrado = decrypt(cifrado);
            const exito = texto === descifrado;
            
            resultados.pruebas.push({
                nombre: "Cifrado y descifrado de texto simple",
                exito: exito,
                detalles: {
                    original: texto,
                    cifrado: cifrado.substring(0, 50) + '...',
                    descifrado: descifrado
                }
            });
            resultados.resumen.total++;
            if (exito) resultados.resumen.exitosas++; else resultados.resumen.fallidas++;
        } catch (error) {
            resultados.pruebas.push({
                nombre: "Cifrado y descifrado de texto simple",
                exito: false,
                error: error.message
            });
            resultados.resumen.total++;
            resultados.resumen.fallidas++;
        }

        // Prueba 2: Cifrado de objeto
        try {
            const objeto = {
                email: "test@example.com",
                telefono: "5551234567",
                nombre: "Test User"
            };
            const cifrado = encryptObject(objeto);
            const descifrado = decryptObject(cifrado);
            const exito = objeto.email === descifrado.email && objeto.telefono === descifrado.telefono;
            
            resultados.pruebas.push({
                nombre: "Cifrado y descifrado de objeto",
                exito: exito,
                detalles: {
                    original: objeto,
                    cifrado: {
                        email: cifrado.email.substring(0, 50) + '...',
                        telefono: cifrado.telefono.substring(0, 50) + '...'
                    },
                    descifrado: descifrado
                }
            });
            resultados.resumen.total++;
            if (exito) resultados.resumen.exitosas++; else resultados.resumen.fallidas++;
        } catch (error) {
            resultados.pruebas.push({
                nombre: "Cifrado y descifrado de objeto",
                exito: false,
                error: error.message
            });
            resultados.resumen.total++;
            resultados.resumen.fallidas++;
        }

        // Prueba 3: Verificar IV aleatorio
        try {
            const texto = "Mismo texto";
            const cifrado1 = encrypt(texto);
            const cifrado2 = encrypt(texto);
            const cifrado3 = encrypt(texto);
            const exito = cifrado1 !== cifrado2 && cifrado1 !== cifrado3 && cifrado2 !== cifrado3;
            
            resultados.pruebas.push({
                nombre: "Verificación de IV aleatorio",
                exito: exito,
                detalles: {
                    texto: texto,
                    cifrado1: cifrado1.substring(0, 30) + '...',
                    cifrado2: cifrado2.substring(0, 30) + '...',
                    cifrado3: cifrado3.substring(0, 30) + '...',
                    son_diferentes: exito
                }
            });
            resultados.resumen.total++;
            if (exito) resultados.resumen.exitosas++; else resultados.resumen.fallidas++;
        } catch (error) {
            resultados.pruebas.push({
                nombre: "Verificación de IV aleatorio",
                exito: false,
                error: error.message
            });
            resultados.resumen.total++;
            resultados.resumen.fallidas++;
        }

        resultados.resumen.mensaje = resultados.resumen.fallidas === 0
            ? "✅ Todas las pruebas pasaron correctamente"
            : `⚠️ ${resultados.resumen.fallidas} de ${resultados.resumen.total} pruebas fallaron`;

        res.json(resultados);
    } catch (error) {
        console.error('Error en prueba completa:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;



