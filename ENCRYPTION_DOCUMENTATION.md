# Documentación de Cifrado Simétrico - Sistema de Salud

## 📋 Resumen

Este sistema implementa **cifrado simétrico AES-256-GCM** para proteger datos sensibles almacenados en la base de datos y en los logs del sistema.

## 🔐 Algoritmo Implementado

### AES-256-GCM (Advanced Encryption Standard)

- **Algoritmo**: AES (Advanced Encryption Standard)
- **Longitud de clave**: 256 bits (32 bytes)
- **Modo**: GCM (Galois/Counter Mode)
- **Ventajas de GCM**:
  - Autenticación integrada (previene manipulación de datos)
  - Confidencialidad garantizada
  - Resistente a ataques de padding oracle
  - Eficiente en términos de rendimiento

## 📍 Ubicación de la Implementación

### Módulo Principal
- **Archivo**: `/server/crypto.js`
- **Funciones principales**:
  - `encrypt(plaintext)` - Cifra un texto plano
  - `decrypt(encryptedData)` - Descifra un texto cifrado
  - `encryptObject(data, sensitiveFields)` - Cifra campos sensibles de un objeto
  - `decryptObject(data, sensitiveFields)` - Descifra campos sensibles de un objeto
  - `encryptEmailForLogs(email)` - Cifra email para logs (privacidad)

### Aplicación del Cifrado

#### 1. **Datos de Usuario (app.js)**
- **Ubicación**: Líneas 148, 245
- **Qué se cifra**: Datos del usuario antes de guardar en Firestore
- **Campos cifrados**: email, teléfono, CURP, dirección, contacto de emergencia

#### 2. **Rutas de Paciente (routes/patient.js)**
- **Ubicación**: 
  - Línea 44: Descifrado al leer perfil
  - Línea 83: Cifrado al actualizar perfil
  - Línea 114: Descifrado de expedientes médicos
  - Línea 162: Cifrado de solicitudes de cita (campo `reason`)
  - Línea 193: Descifrado de citas (campos `reason`, `notes`)

#### 3. **Rutas de Doctor (routes/doctor.js)**
- **Ubicación**:
  - Línea 44: Descifrado de datos de pacientes
  - Línea 84: Descifrado de datos del paciente y expediente
  - Línea 138: Cifrado de entradas médicas (diagnosis, treatment, notes, medications)

#### 4. **Rutas de Administrador (routes/admin.js)**
- **Ubicación**:
  - Línea 40: Descifrado de datos de usuarios (email, nombre)

#### 5. **Logs de Seguridad (app.js)**
- **Ubicación**: Líneas 141, 238
- **Qué se cifra**: Emails en logs de seguridad
- **Método**: `encryptEmailForLogs()` - Cifra parcialmente el email para logs

## 🔑 Configuración de la Clave de Cifrado

### Variable de Entorno

La clave de cifrado se configura mediante la variable de entorno `ENCRYPTION_KEY`:

```env
ENCRYPTION_KEY=tu-clave-de-cifrado-segura-de-al-menos-32-caracteres
```

### Generar una Clave Segura

Para generar una clave segura de 32 bytes (256 bits):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

O para una clave más larga (64 caracteres):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### ⚠️ IMPORTANTE - Seguridad de la Clave

1. **NUNCA** compartas la clave de cifrado
2. **NUNCA** la subas a repositorios Git
3. **SIEMPRE** usa una clave diferente en desarrollo y producción
4. **GUARDA** la clave de forma segura (usando un gestor de secretos)
5. Si cambias la clave, **NO podrás descifrar** los datos antiguos

## 📊 Datos que se Cifran

### Por Defecto (campos sensibles automáticos)
- `email` - Correo electrónico
- `telefono` / `phone` - Número de teléfono
- `curp` - CURP (Clave Única de Registro de Población)
- `direccion` / `address` - Dirección
- `contactoEmergencia` / `emergencyContact` - Contacto de emergencia
- `diagnosis` / `diagnostico` - Diagnóstico médico
- `treatment` / `tratamiento` - Tratamiento médico
- `notes` / `notas` - Notas médicas
- `medications` / `medicamentos` - Medicamentos
- `reason` / `motivo` - Motivo de consulta
- `allergies` / `alergias` - Alergias

### Formato de Datos Cifrados

Los datos cifrados se almacenan en formato base64 con la estructura:
```
IV:TAG:ENCRYPTED_DATA
```

Donde:
- **IV**: Vector de inicialización (12 bytes, base64)
- **TAG**: Tag de autenticación GCM (16 bytes, base64)
- **ENCRYPTED_DATA**: Datos cifrados (base64)

## 🔄 Flujo de Cifrado/Descifrado

### Al Guardar Datos
1. Los datos sensibles se reciben en texto plano
2. Se aplica `encryptObject()` para cifrar campos sensibles
3. Los datos cifrados se guardan en Firestore

### Al Leer Datos
1. Los datos cifrados se leen de Firestore
2. Se aplica `decryptObject()` para descifrar campos sensibles
3. Los datos descifrados se devuelven al cliente

## 🧪 Ejemplo de Uso

```javascript
const { encrypt, decrypt, encryptObject, decryptObject } = require('./server/crypto');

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

## 🔒 Compatibilidad con Datos Existentes

El sistema es compatible con datos antiguos no cifrados:
- Si un dato no está en formato cifrado, se retorna como está
- Esto permite migración gradual de datos existentes
- Los nuevos datos siempre se cifran automáticamente

## 📝 Notas Técnicas

### Rendimiento
- AES-256-GCM es eficiente y rápido
- El cifrado/descifrado se realiza en memoria
- No hay impacto significativo en el rendimiento de la aplicación

### Seguridad
- Cada cifrado usa un IV (vector de inicialización) único y aleatorio
- El tag de autenticación previene manipulación de datos
- La clave nunca se almacena en texto plano
- Si la clave no está configurada, se usa una clave por defecto (solo desarrollo)

### Limitaciones
- Los datos cifrados no se pueden buscar directamente en la base de datos
- Los campos cifrados no se pueden usar para ordenamiento o filtrado
- Si se pierde la clave, los datos no se pueden recuperar

## 🚀 Próximos Pasos Recomendados

1. **Rotación de Claves**: Implementar sistema de rotación de claves
2. **Búsqueda Encriptada**: Implementar búsqueda en campos cifrados si es necesario
3. **Auditoría**: Registrar todas las operaciones de cifrado/descifrado
4. **Backup de Claves**: Implementar backup seguro de claves de cifrado

## 📞 Soporte

Para dudas sobre la implementación de cifrado, contactar al equipo de desarrollo.

---

**Última actualización**: Enero 2024  
**Versión del algoritmo**: AES-256-GCM  
**Módulo**: `crypto` nativo de Node.js

