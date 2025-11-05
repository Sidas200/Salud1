/**
 * Módulo de Cifrado Simétrico
 * 
 * Implementa cifrado AES-256-GCM para proteger datos sensibles.
 * 
 * Algoritmo: AES-256 (Advanced Encryption Standard con clave de 256 bits)
 * Modo: GCM (Galois/Counter Mode) - proporciona autenticación y confidencialidad
 * 
 * Uso:
 *   - Cifrar datos sensibles antes de guardarlos en base de datos
 *   - Descifrar datos sensibles al leerlos de la base de datos
 *   - Cifrar información sensible en logs
 * 
 * Datos que se cifran:
 *   - Email
 *   - Teléfono
 *   - CURP
 *   - Dirección
 *   - Contacto de emergencia
 *   - Información médica (diagnósticos, tratamientos, notas, medicamentos)
 */

const crypto = require('crypto');

// Configuración del algoritmo
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits para AES-256
const IV_LENGTH = 12; // 96 bits para GCM (recomendado)
const SALT_LENGTH = 64; // Sal para derivar la clave
const TAG_LENGTH = 16; // Tag de autenticación GCM
const ITERATIONS = 100000; // Iteraciones para PBKDF2

/**
 * Obtiene la clave de cifrado desde variables de entorno
 * Si no existe, usa una clave por defecto (solo para desarrollo)
 * 
 * IMPORTANTE: En producción, siempre debe usarse ENCRYPTION_KEY desde variables de entorno
 */
function getEncryptionKey() {
    const key = process.env.ENCRYPTION_KEY;
    
    if (!key) {
        console.warn('⚠️  ENCRYPTION_KEY no está configurada. Usando clave por defecto (NO USAR EN PRODUCCIÓN)');
        // Clave por defecto para desarrollo (32 bytes)
        return 'default-dev-key-32-bytes-long!!'; // NO USAR EN PRODUCCIÓN
    }
    
    // Si la clave viene como string, derivarla usando PBKDF2
    const keyBuffer = Buffer.from(key, 'utf8');
    
    // Si la clave tiene menos de 32 bytes, derivarla
    if (keyBuffer.length < KEY_LENGTH) {
        const salt = crypto.randomBytes(SALT_LENGTH);
        return crypto.pbkdf2Sync(key, salt, ITERATIONS, KEY_LENGTH, 'sha256');
    }
    
    // Si tiene exactamente 32 bytes, usarla directamente
    if (keyBuffer.length === KEY_LENGTH) {
        return keyBuffer;
    }
    
    // Si es más larga, tomar los primeros 32 bytes
    return keyBuffer.slice(0, KEY_LENGTH);
}

/**
 * Cifra un texto usando AES-256-GCM
 * 
 * @param {string} plaintext - Texto a cifrar
 * @returns {string} - Texto cifrado en formato base64 (IV:TAG:ENCRYPTED_DATA)
 */
function encrypt(plaintext) {
    if (!plaintext || plaintext === '') {
        return plaintext; // No cifrar valores vacíos
    }
    
    try {
        const key = getEncryptionKey();
        const iv = crypto.randomBytes(IV_LENGTH);
        
        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
        
        // Cifrar el texto
        let encrypted = cipher.update(plaintext, 'utf8', 'base64');
        encrypted += cipher.final('base64');
        
        // Obtener el tag de autenticación
        const tag = cipher.getAuthTag();
        
        // Formato: IV:TAG:ENCRYPTED_DATA (todo en base64)
        const result = `${iv.toString('base64')}:${tag.toString('base64')}:${encrypted}`;
        
        return result;
    } catch (error) {
        console.error('Error cifrando datos:', error);
        throw new Error('Error al cifrar datos sensibles');
    }
}

/**
 * Descifra un texto cifrado usando AES-256-GCM
 * 
 * @param {string} encryptedData - Texto cifrado en formato base64 (IV:TAG:ENCRYPTED_DATA)
 * @returns {string} - Texto descifrado
 */
function decrypt(encryptedData) {
    if (!encryptedData || encryptedData === '') {
        return encryptedData; // No descifrar valores vacíos
    }
    
    // Si el dato no está en el formato esperado, asumir que no está cifrado
    // (para compatibilidad con datos antiguos)
    if (!encryptedData.includes(':')) {
        return encryptedData;
    }
    
    try {
        const key = getEncryptionKey();
        const parts = encryptedData.split(':');
        
        if (parts.length !== 3) {
            throw new Error('Formato de datos cifrados inválido');
        }
        
        const iv = Buffer.from(parts[0], 'base64');
        const tag = Buffer.from(parts[1], 'base64');
        const encrypted = parts[2];
        
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);
        
        let decrypted = decipher.update(encrypted, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    } catch (error) {
        console.error('Error descifrando datos:', error);
        // Si falla el descifrado, podría ser un dato antiguo no cifrado
        // En producción, podrías querer lanzar el error
        return encryptedData; // Retornar el valor original si falla
    }
}

/**
 * Cifra un objeto completo, cifrando solo los campos sensibles especificados
 * 
 * @param {Object} data - Objeto a cifrar
 * @param {Array<string>} sensitiveFields - Lista de campos sensibles a cifrar
 * @returns {Object} - Objeto con campos sensibles cifrados
 */
function encryptObject(data, sensitiveFields = []) {
    if (!data || typeof data !== 'object') {
        return data;
    }
    
    const encrypted = { ...data };
    
    // Campos sensibles por defecto
    const defaultSensitiveFields = [
        'email', 'telefono', 'phone', 'curp', 'direccion', 'address',
        'contactoEmergencia', 'emergencyContact', 'diagnosis', 'diagnostico',
        'treatment', 'tratamiento', 'notes', 'notas', 'medications', 'medicamentos',
        'reason', 'motivo', 'allergies', 'alergias'
    ];
    
    const fieldsToEncrypt = sensitiveFields.length > 0 
        ? sensitiveFields 
        : defaultSensitiveFields;
    
    for (const field of fieldsToEncrypt) {
        if (encrypted[field] && typeof encrypted[field] === 'string') {
            encrypted[field] = encrypt(encrypted[field]);
        }
    }
    
    return encrypted;
}

/**
 * Descifra un objeto completo, descifrando solo los campos sensibles especificados
 * 
 * @param {Object} data - Objeto a descifrar
 * @param {Array<string>} sensitiveFields - Lista de campos sensibles a descifrar
 * @returns {Object} - Objeto con campos sensibles descifrados
 */
function decryptObject(data, sensitiveFields = []) {
    if (!data || typeof data !== 'object') {
        return data;
    }
    
    const decrypted = { ...data };
    
    // Campos sensibles por defecto
    const defaultSensitiveFields = [
        'email', 'telefono', 'phone', 'curp', 'direccion', 'address',
        'contactoEmergencia', 'emergencyContact', 'diagnosis', 'diagnostico',
        'treatment', 'tratamiento', 'notes', 'notas', 'medications', 'medicamentos',
        'reason', 'motivo', 'allergies', 'alergias'
    ];
    
    const fieldsToDecrypt = sensitiveFields.length > 0 
        ? sensitiveFields 
        : defaultSensitiveFields;
    
    for (const field of fieldsToDecrypt) {
        if (decrypted[field] && typeof decrypted[field] === 'string') {
            decrypted[field] = decrypt(decrypted[field]);
        }
    }
    
    return decrypted;
}

/**
 * Cifra un email para logs (cifra solo la parte local, mantiene el dominio visible)
 * 
 * @param {string} email - Email a cifrar parcialmente
 * @returns {string} - Email con parte local cifrada
 */
function encryptEmailForLogs(email) {
    if (!email || !email.includes('@')) {
        return encrypt(email);
    }
    
    const [localPart, domain] = email.split('@');
    const encryptedLocal = encrypt(localPart);
    
    // Retornar solo los primeros caracteres del cifrado para logs
    return `${encryptedLocal.substring(0, 8)}...@${domain}`;
}

module.exports = {
    encrypt,
    decrypt,
    encryptObject,
    decryptObject,
    encryptEmailForLogs,
    ALGORITHM,
    getEncryptionKey // Exportado para testing
};

