/**
 * Script de Prueba de Cifrado
 * 
 * Este script verifica que el módulo de cifrado funciona correctamente.
 * 
 * Uso:
 *   node test-encryption.js
 */

require('dotenv').config();
const { encrypt, decrypt, encryptObject, decryptObject, encryptEmailForLogs } = require('./server/crypto');

console.log('\n🔐 ========================================');
console.log('   PRUEBA DE CIFRADO AES-256-GCM');
console.log('========================================\n');

// Colores para la salida (si está disponible)
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function printTest(name, testFn) {
    try {
        const result = testFn();
        console.log(`${colors.green}✓${colors.reset} ${name}`);
        return { success: true, result };
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} ${name}`);
        console.log(`  ${colors.red}Error:${colors.reset} ${error.message}`);
        return { success: false, error };
    }
}

// Verificar configuración de clave
console.log(`${colors.blue}📋 Configuración:${colors.reset}`);
if (process.env.ENCRYPTION_KEY) {
    console.log(`  ${colors.green}✓${colors.reset} ENCRYPTION_KEY está configurada`);
    console.log(`  Longitud: ${process.env.ENCRYPTION_KEY.length} caracteres`);
} else {
    console.log(`  ${colors.yellow}⚠${colors.reset} ENCRYPTION_KEY no está configurada (usando clave por defecto)`);
}
console.log('');

// Prueba 1: Cifrado y descifrado de texto simple
console.log(`${colors.cyan}Prueba 1: Cifrado y Descifrado de Texto Simple${colors.reset}`);
const textoPlano = "Información sensible de prueba";
const textoCifrado = encrypt(textoPlano);
console.log(`  Texto original: "${textoPlano}"`);
console.log(`  Texto cifrado:  "${textoCifrado.substring(0, 50)}..."`);
console.log(`  Formato: IV:TAG:ENCRYPTED_DATA (${textoCifrado.split(':').length} partes)`);

const result1 = printTest('Cifrado de texto simple', () => {
    if (!textoCifrado || textoCifrado === textoPlano) {
        throw new Error('El texto no se cifró correctamente');
    }
    if (!textoCifrado.includes(':')) {
        throw new Error('El formato del texto cifrado es incorrecto');
    }
    return textoCifrado;
});

const result2 = printTest('Descifrado de texto cifrado', () => {
    const textoDescifrado = decrypt(textoCifrado);
    if (textoDescifrado !== textoPlano) {
        throw new Error(`El texto descifrado no coincide. Esperado: "${textoPlano}", Obtenido: "${textoDescifrado}"`);
    }
    return textoDescifrado;
});

console.log('');

// Prueba 2: Cifrado de objeto con campos sensibles
console.log(`${colors.cyan}Prueba 2: Cifrado y Descifrado de Objetos${colors.reset}`);
const datosUsuario = {
    nombre: "Juan Pérez García",
    email: "juan.perez@example.com",
    telefono: "5551234567",
    curp: "PEGJ800101HDFRRN01",
    direccion: "Calle Principal 123, Ciudad",
    edad: 30,
    role: "patient"
};

const datosCifrados = encryptObject(datosUsuario);
console.log(`  Datos originales:`, datosUsuario);
console.log(`  Email cifrado:    "${datosCifrados.email.substring(0, 50)}..."`);
console.log(`  Teléfono cifrado: "${datosCifrados.telefono.substring(0, 50)}..."`);

const result3 = printTest('Cifrado de objeto', () => {
    if (datosCifrados.email === datosUsuario.email) {
        throw new Error('El email no se cifró');
    }
    if (datosCifrados.telefono === datosUsuario.telefono) {
        throw new Error('El teléfono no se cifró');
    }
    if (datosCifrados.nombre !== datosUsuario.nombre) {
        throw new Error('El nombre no debería estar cifrado');
    }
    return datosCifrados;
});

const result4 = printTest('Descifrado de objeto', () => {
    const datosDescifrados = decryptObject(datosCifrados);
    if (datosDescifrados.email !== datosUsuario.email) {
        throw new Error(`Email no coincide. Esperado: "${datosUsuario.email}", Obtenido: "${datosDescifrados.email}"`);
    }
    if (datosDescifrados.telefono !== datosUsuario.telefono) {
        throw new Error(`Teléfono no coincide`);
    }
    return datosDescifrados;
});

console.log('');

// Prueba 3: Cifrado de información médica
console.log(`${colors.cyan}Prueba 3: Cifrado de Información Médica${colors.reset}`);
const datosMedicos = {
    patientId: "patient123",
    diagnosis: "Diabetes tipo 2",
    treatment: "Metformina 500mg, 2 veces al día",
    notes: "Paciente requiere seguimiento cada 3 meses",
    medications: ["Metformina", "Insulina"]
};

const datosMedicosCifrados = encryptObject(datosMedicos, ['diagnosis', 'treatment', 'notes', 'medications']);

const result5 = printTest('Cifrado de datos médicos', () => {
    if (datosMedicosCifrados.diagnosis === datosMedicos.diagnosis) {
        throw new Error('El diagnóstico no se cifró');
    }
    return datosMedicosCifrados;
});

const result6 = printTest('Descifrado de datos médicos', () => {
    const datosMedicosDescifrados = decryptObject(datosMedicosCifrados, ['diagnosis', 'treatment', 'notes', 'medications']);
    if (datosMedicosDescifrados.diagnosis !== datosMedicos.diagnosis) {
        throw new Error('El diagnóstico no se descifró correctamente');
    }
    return datosMedicosDescifrados;
});

console.log('');

// Prueba 4: Cifrado de email para logs
console.log(`${colors.cyan}Prueba 4: Cifrado de Email para Logs${colors.reset}`);
const emailOriginal = "usuario.secreto@example.com";
const emailCifrado = encryptEmailForLogs(emailOriginal);
console.log(`  Email original: "${emailOriginal}"`);
console.log(`  Email cifrado:   "${emailCifrado}"`);

const result7 = printTest('Cifrado de email para logs', () => {
    if (!emailCifrado.includes('@')) {
        throw new Error('El email cifrado debe mantener el dominio');
    }
    if (emailCifrado === emailOriginal) {
        throw new Error('El email no se cifró');
    }
    return emailCifrado;
});

console.log('');

// Prueba 5: Verificar que el mismo texto produce diferentes cifrados (IV aleatorio)
console.log(`${colors.cyan}Prueba 5: Verificación de IV Aleatorio${colors.reset}`);
const mismoTexto = "Mismo texto, diferentes cifrados";
const cifrado1 = encrypt(mismoTexto);
const cifrado2 = encrypt(mismoTexto);
const cifrado3 = encrypt(mismoTexto);

console.log(`  Cifrado 1: "${cifrado1.substring(0, 30)}..."`);
console.log(`  Cifrado 2: "${cifrado2.substring(0, 30)}..."`);
console.log(`  Cifrado 3: "${cifrado3.substring(0, 30)}..."`);

const result8 = printTest('Mismo texto produce diferentes cifrados', () => {
    if (cifrado1 === cifrado2 || cifrado1 === cifrado3 || cifrado2 === cifrado3) {
        throw new Error('Los cifrados deberían ser diferentes debido al IV aleatorio');
    }
    // Verificar que todos se pueden descifrar correctamente
    if (decrypt(cifrado1) !== mismoTexto) {
        throw new Error('El primer cifrado no se descifra correctamente');
    }
    if (decrypt(cifrado2) !== mismoTexto) {
        throw new Error('El segundo cifrado no se descifra correctamente');
    }
    if (decrypt(cifrado3) !== mismoTexto) {
        throw new Error('El tercer cifrado no se descifra correctamente');
    }
    return true;
});

console.log('');

// Prueba 6: Verificar que datos no cifrados no causan errores
console.log(`${colors.cyan}Prueba 6: Compatibilidad con Datos No Cifrados${colors.reset}`);
const datosNoCifrados = {
    nombre: "María García",
    email: "maria@example.com",
    edad: 25
};

const result9 = printTest('Descifrado de datos no cifrados', () => {
    const resultado = decryptObject(datosNoCifrados);
    // No debería lanzar error, debería retornar los datos como están
    return resultado;
});

console.log('');

// Resumen de resultados
console.log(`${colors.blue}📊 Resumen de Pruebas:${colors.reset}`);
const totalPruebas = 9;
const pruebasExitosas = [result1, result2, result3, result4, result5, result6, result7, result8, result9]
    .filter(r => r.success).length;

console.log(`  Total de pruebas: ${totalPruebas}`);
console.log(`  ${colors.green}Exitosas: ${pruebasExitosas}${colors.reset}`);
console.log(`  ${colors.red}Fallidas: ${totalPruebas - pruebasExitosas}${colors.reset}`);

if (pruebasExitosas === totalPruebas) {
    console.log(`\n${colors.green}✅ ¡Todas las pruebas pasaron! El cifrado funciona correctamente.${colors.reset}\n`);
    process.exit(0);
} else {
    console.log(`\n${colors.red}❌ Algunas pruebas fallaron. Revisa los errores arriba.${colors.reset}\n`);
    process.exit(1);
}



