# Documentación del Módulo de Cifrado Asimétrico RSA

## 📋 Resumen

Este módulo implementa **cifrado asimétrico RSA (Rivest-Shamir-Adleman)** para proteger datos sensibles almacenados en la base de datos.

## 🔐 Algoritmo Implementado

### RSA (Rivest-Shamir-Adleman)

- **Algoritmo**: RSA
- **Longitud de clave**: 2048 bits (recomendado para seguridad)
- **Esquema de cifrado**: RSA-OAEP (Optimal Asymmetric Encryption Padding)
- **Hash**: SHA-256
- **Ventajas**:
  - Cifrado asimétrico: usa par de claves (pública y privada)
  - La clave pública cifra los datos
  - La clave privada descifra los datos
  - Más seguro para intercambio de datos
  - No requiere compartir la clave secreta

## 📍 Ubicación de la Implementación

### Módulo Principal
- **Archivo**: `/server/cryptoRSA.js`
- **Funciones principales**:
  - `encrypt(plaintext)` - Cifra un texto plano usando la clave pública
  - `decrypt(encryptedData)` - Descifra un texto cifrado usando la clave privada
  - `encryptObject(data, sensitiveFields)` - Cifra campos sensibles de un objeto
  - `decryptObject(data, sensitiveFields)` - Descifra campos sensibles de un objeto
  - `encryptEmailForLogs(email)` - Cifra email para logs (privacidad)
  - `generateKeyPair()` - Genera un nuevo par de claves RSA
  - `getPublicKey()` - Obtiene la clave pública

### Almacenamiento de Claves

Las claves RSA se almacenan en:
- **Clave privada**: `/secrets/rsa_private_key.pem`
- **Clave pública**: `/secrets/rsa_public_key.pem`

**⚠️ IMPORTANTE**: 
- La clave privada NUNCA debe compartirse
- La clave privada debe estar protegida (no subir a Git)
- Si se pierde la clave privada, NO se pueden descifrar los datos

## 🔑 Generación de Claves

### Generación Automática

El módulo genera automáticamente las claves RSA si no existen:
- Al iniciar la aplicación por primera vez
- Si las claves no se encuentran en el directorio `/secrets/`

### Generación Manual

```javascript
const { generateKeyPair, saveKeyPair } = require('./server/cryptoRSA');

const { publicKey, privateKey } = generateKeyPair();
saveKeyPair(publicKey, privateKey);
```

## 📊 Limitaciones de RSA

### Tamaño Máximo de Datos

RSA tiene limitaciones de tamaño:
- **Con clave de 2048 bits**: puede cifrar hasta **245 bytes** (~245 caracteres) con OAEP
- Para datos más grandes, se recomienda usar cifrado híbrido (RSA + AES)

### Solución para Datos Grandes

Si necesitas cifrar datos más grandes:
1. Generar una clave AES aleatoria
2. Cifrar los datos con AES
3. Cifrar la clave AES con RSA
4. Almacenar ambos datos cifrados

## 🔄 Flujo de Cifrado/Descifrado

### Al Guardar Datos
1. Los datos sensibles se reciben en texto plano
2. Se aplica `encryptObject()` para cifrar campos sensibles usando la clave pública
3. Los datos cifrados se guardan en Firestore

### Al Leer Datos
1. Los datos cifrados se leen de Firestore
2. Se aplica `decryptObject()` para descifrar campos sensibles usando la clave privada
3. Los datos descifrados se devuelven al cliente

## 🧪 Ejemplo de Uso

```javascript
const { encrypt, decrypt, encryptObject, decryptObject } = require('./server/cryptoRSA');

// Cifrar un texto simple
const textoPlano = "información sensible";
const textoCifrado = encrypt(textoPlano);
console.log("Cifrado:", textoCifrado);

// Descifrar
const textoDescifrado = decrypt(textoCifrado);
console.log("Descifrado:", textoDescifrado);

// Cifrar un objeto
const datosUsuario = {
    nombre: "Juan Pérez",
    email: "juan@example.com",
    telefono: "5551234567",
    edad: 30
};

const datosCifrados = encryptObject(datosUsuario);
console.log("Datos cifrados:", datosCifrados);

// Descifrar el objeto
const datosDescifrados = decryptObject(datosCifrados);
console.log("Datos descifrados:", datosDescifrados);
```

## 📝 Formato de Datos Cifrados

Los datos cifrados se almacenan en formato **base64**.

Ejemplo:
```
Original: "juan@example.com"
Cifrado: "aBc123XyZ456DeF789..."
```

## 🔒 Seguridad

### Ventajas de RSA
- **Cifrado asimétrico**: No requiere compartir clave secreta
- **Autenticación**: Puede usarse para firmas digitales
- **Intercambio seguro**: Ideal para comunicación entre sistemas

### Consideraciones
- **Rendimiento**: RSA es más lento que AES para grandes volúmenes de datos
- **Tamaño**: Los datos cifrados son más grandes que con AES
- **Clave privada**: Debe protegerse cuidadosamente

## 🔄 Migración desde Cifrado Simétrico

Si migras desde cifrado simétrico (AES):
1. Los datos antiguos cifrados con AES no se pueden descifrar con RSA
2. Necesitarás migrar los datos existentes
3. O mantener ambos sistemas durante la transición

## 📚 Referencias Técnicas

- **RSA**: Algoritmo de cifrado asimétrico desarrollado en 1977
- **OAEP**: Optimal Asymmetric Encryption Padding (mejora la seguridad de RSA)
- **SHA-256**: Algoritmo de hash usado en OAEP
- **2048 bits**: Tamaño de clave recomendado para seguridad actual

## 🛠️ Configuración

### Variables de Entorno

No se requieren variables de entorno para RSA. Las claves se generan automáticamente.

### Permisos de Archivos

Asegúrate de que las claves tengan permisos restrictivos:
```bash
chmod 600 secrets/rsa_private_key.pem
chmod 644 secrets/rsa_public_key.pem
```

## ⚠️ Advertencias Importantes

1. **NUNCA** compartas la clave privada
2. **NUNCA** subas la clave privada a repositorios Git
3. **SIEMPRE** haz backup de las claves en lugar seguro
4. Si cambias las claves, **NO podrás descifrar** los datos antiguos
5. La clave privada debe estar protegida con permisos restrictivos

## 📊 Comparación: RSA vs AES

| Característica | RSA | AES |
|---------------|-----|-----|
| Tipo | Asimétrico | Simétrico |
| Velocidad | Más lento | Más rápido |
| Tamaño máximo | ~245 bytes | Ilimitado |
| Seguridad | Alta | Alta |
| Uso | Intercambio de claves | Cifrado masivo |

