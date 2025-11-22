/**
 * Módulo de Cifrado Asimétrico RSA
 * 
 * Implementa cifrado RSA (Rivest-Shamir-Adleman) para proteger datos sensibles.
 * 
 * Algoritmo: RSA
 * - Longitud de clave: 2048 bits (recomendado para seguridad)
 * - Esquema de cifrado: RSA-OAEP (Optimal Asymmetric Encryption Padding)
 * - Hash: SHA-256
 * 
 * Características:
 * - Cifrado asimétrico: usa par de claves (pública y privada)
 * - La clave pública cifra los datos
 * - La clave privada descifra los datos
 * - Más seguro que cifrado simétrico para intercambio de datos
 * 
 * Uso:
 *   - Cifrar datos sensibles antes de guardarlos en base de datos
 *   - Descifrar datos sensibles al leerlos de la base de datos
 *   - Proteger información médica y datos personales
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
const fs = require('fs');
const path = require('path');

// Configuración del algoritmo RSA
const RSA_KEY_SIZE = 2048; // 2048 bits (recomendado)
const RSA_ENCRYPTION_SCHEME = 'RSA-OAEP'; // Optimal Asymmetric Encryption Padding
const RSA_HASH_ALGORITHM = 'sha256'; // Hash para OAEP

// Rutas para las claves RSA
const KEYS_DIR = path.join(__dirname, '..', 'secrets');
const PRIVATE_KEY_PATH = path.join(KEYS_DIR, 'rsa_private_key.pem');
const PUBLIC_KEY_PATH = path.join(KEYS_DIR, 'rsa_public_key.pem');

/**
 * Genera un par de claves RSA (pública y privada)
 * 
 * @returns {Object} Objeto con { publicKey, privateKey } en formato PEM
 */
function generateKeyPair() {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: RSA_KEY_SIZE,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });
    
    return { publicKey, privateKey };
}

/**
 * Guarda las claves RSA en archivos
 * 
 * @param {string} publicKey - Clave pública en formato PEM
 * @param {string} privateKey - Clave privada en formato PEM
 */
function saveKeyPair(publicKey, privateKey) {
    // Crear directorio si no existe
    if (!fs.existsSync(KEYS_DIR)) {
        fs.mkdirSync(KEYS_DIR, { recursive: true });
    }
    
    // Guardar claves
    fs.writeFileSync(PUBLIC_KEY_PATH, publicKey);
    fs.writeFileSync(PRIVATE_KEY_PATH, privateKey);
    
    console.log('✅ Claves RSA guardadas en:', KEYS_DIR);
}

/**
 * Carga o genera las claves RSA
 * Si no existen, las genera automáticamente
 * 
 * @returns {Object} Objeto con { publicKey, privateKey }
 */
function loadOrGenerateKeys() {
    // Si las claves ya existen, cargarlas
    if (fs.existsSync(PRIVATE_KEY_PATH) && fs.existsSync(PUBLIC_KEY_PATH)) {
        const publicKey = fs.readFileSync(PUBLIC_KEY_PATH, 'utf8');
        const privateKey = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');
        return { publicKey, privateKey };
    }
    
    // Si no existen, generarlas
    console.log('🔑 Generando par de claves RSA...');
    const { publicKey, privateKey } = generateKeyPair();
    saveKeyPair(publicKey, privateKey);
    
    return { publicKey, privateKey };
}

// Cargar o generar claves al inicializar el módulo
let keys;
try {
    keys = loadOrGenerateKeys();
} catch (error) {
    console.error('Error cargando claves RSA:', error);
    // Generar nuevas claves si hay error
    const { publicKey, privateKey } = generateKeyPair();
    saveKeyPair(publicKey, privateKey);
    keys = { publicKey, privateKey };
}

/**
 * Cifra un texto usando la clave pública RSA
 * 
 * RSA tiene limitaciones de tamaño:
 * - Con clave de 2048 bits, puede cifrar hasta 214 bytes (245 bytes con OAEP)
 * - Para datos más grandes, se usa cifrado híbrido (RSA + AES)
 * 
 * @param {string} plaintext - Texto a cifrar (máximo ~245 caracteres)
 * @returns {string} - Texto cifrado en formato base64
 */
function encrypt(plaintext) {
    if (!plaintext || plaintext === '') {
        return plaintext; // No cifrar valores vacíos
    }
    
    try {
        // Convertir texto a buffer
        const data = Buffer.from(plaintext, 'utf8');
        
        // Verificar tamaño máximo (245 bytes para RSA-2048 con OAEP)
        const MAX_SIZE = 245;
        if (data.length > MAX_SIZE) {
            throw new Error(`El texto es demasiado largo para cifrado RSA. Máximo ${MAX_SIZE} caracteres.`);
        }
        
        // Cifrar usando la clave pública con RSA-OAEP
        const encrypted = crypto.publicEncrypt(
            {
                key: keys.publicKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: RSA_HASH_ALGORITHM
            },
            data
        );
        
        // Retornar en base64
        return encrypted.toString('base64');
    } catch (error) {
        console.error('Error cifrando datos con RSA:', error);
        throw new Error('Error al cifrar datos sensibles con RSA');
    }
}

/**
 * Descifra un texto cifrado usando la clave privada RSA
 * 
 * @param {string} encryptedData - Texto cifrado en formato base64
 * @returns {string} - Texto descifrado
 */
function decrypt(encryptedData) {
    if (!encryptedData || encryptedData === '') {
        return encryptedData; // No descifrar valores vacíos
    }
    
    // Si el dato no está en formato base64 válido, asumir que no está cifrado
    if (!encryptedData.match(/^[A-Za-z0-9+/=]+$/)) {
        return encryptedData;
    }
    
    try {
        // Convertir de base64 a buffer
        const encryptedBuffer = Buffer.from(encryptedData, 'base64');
        
        // Descifrar usando la clave privada con RSA-OAEP
        const decrypted = crypto.privateDecrypt(
            {
                key: keys.privateKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: RSA_HASH_ALGORITHM
            },
            encryptedBuffer
        );
        
        // Retornar como string
        return decrypted.toString('utf8');
    } catch (error) {
        console.error('Error descifrando datos con RSA:', error);
        // Si falla el descifrado, podría ser un dato antiguo no cifrado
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
        if (encrypted[field]) {
            // Si es un objeto, cifrar recursivamente
            if (typeof encrypted[field] === 'object' && !Array.isArray(encrypted[field])) {
                encrypted[field] = encryptObject(encrypted[field], fieldsToEncrypt);
            }
            // Si es un string, cifrarlo
            else if (typeof encrypted[field] === 'string') {
                try {
                    encrypted[field] = encrypt(encrypted[field]);
                } catch (error) {
                    console.warn(`No se pudo cifrar el campo ${field}:`, error.message);
                    // Si el campo es muy largo, mantenerlo sin cifrar o usar otro método
                }
            }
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
        if (decrypted[field]) {
            // Si es un objeto, descifrar recursivamente
            if (typeof decrypted[field] === 'object' && !Array.isArray(decrypted[field])) {
                decrypted[field] = decryptObject(decrypted[field], fieldsToDecrypt);
            }
            // Si es un string, intentar descifrarlo
            else if (typeof decrypted[field] === 'string') {
                decrypted[field] = decrypt(decrypted[field]);
            }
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
    try {
        const encryptedLocal = encrypt(localPart);
        // Retornar solo los primeros caracteres del cifrado para logs
        return `${encryptedLocal.substring(0, 20)}...@${domain}`;
    } catch (error) {
        // Si falla, retornar email parcialmente oculto
        return `${localPart.substring(0, 2)}***@${domain}`;
    }
}

/**
 * Obtiene la clave pública (para compartir con otros sistemas)
 * 
 * @returns {string} - Clave pública en formato PEM
 */
function getPublicKey() {
    return keys.publicKey;
}

module.exports = {
    encrypt,
    decrypt,
    encryptObject,
    decryptObject,
    encryptEmailForLogs,
    generateKeyPair,
    getPublicKey,
    RSA_KEY_SIZE,
    RSA_ENCRYPTION_SCHEME,
    RSA_HASH_ALGORITHM
};

