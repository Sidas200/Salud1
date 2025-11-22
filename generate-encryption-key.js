/**
 * Script para Generar Clave de Cifrado Segura
 * 
 * Este script genera una clave de cifrado segura de 32 bytes (256 bits)
 * para usar en la variable de entorno ENCRYPTION_KEY.
 * 
 * Uso:
 *   node generate-encryption-key.js
 */

const crypto = require('crypto');

console.log('\n🔐 ========================================');
console.log('   GENERADOR DE CLAVE DE CIFRADO');
console.log('========================================\n');

// Generar clave aleatoria de 32 bytes (256 bits)
const keyBytes = crypto.randomBytes(32);

// Opción 1: Base64 (recomendado para variables de entorno)
const keyBase64 = keyBytes.toString('base64');
console.log('📋 Clave en formato Base64 (recomendado):');
console.log(`   ${keyBase64}`);
console.log(`   Longitud: ${keyBase64.length} caracteres\n`);

// Opción 2: Hexadecimal
const keyHex = keyBytes.toString('hex');
console.log('📋 Clave en formato Hexadecimal:');
console.log(`   ${keyHex}`);
console.log(`   Longitud: ${keyHex.length} caracteres\n`);

// Opción 3: Clave más larga (64 caracteres)
const keyLong = crypto.randomBytes(32).toString('hex');
console.log('📋 Clave larga (64 caracteres):');
console.log(`   ${keyLong}`);
console.log(`   Longitud: ${keyLong.length} caracteres\n`);

console.log('📝 Para usar esta clave, agrega la siguiente línea a tu archivo .env:');
console.log(`   ENCRYPTION_KEY=${keyBase64}\n`);

console.log('⚠️  IMPORTANTE:');
console.log('   - Guarda esta clave en un lugar seguro');
console.log('   - NO la compartas públicamente');
console.log('   - NO la subas a repositorios Git');
console.log('   - Si cambias la clave, NO podrás descifrar datos antiguos');
console.log('   - Usa una clave diferente para desarrollo y producción\n');

