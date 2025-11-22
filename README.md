# 🏥 Sistema de Gestión Médica - Salud1

## 📋 Descripción del Proyecto

**Salud1** es una aplicación web desarrollada para el sector salud que permite la gestión segura de información médica y personal de los usuarios. El sistema implementa las más altas medidas de seguridad y cumple con las normativas mexicanas de protección de datos en el sector salud.

### 🎯 Objetivo
Desarrollar una plataforma web que integre sistemas de autenticación robustos, políticas de seguridad avanzadas y cumplimiento legal para el manejo de información médica sensible.

---

## 🚀 Características Principales

### 🔐 **Sistema de Autenticación Seguro**
- **Firebase Authentication** con tokens JWT
- **Verificación de identidad** en tiempo real
- **Cookies de sesión** HttpOnly y Secure
- **Rate limiting** para prevenir ataques de fuerza bruta

### 🛡️ **Seguridad de Datos**
- **Cifrado en tránsito** (HTTPS obligatorio)
- **Cifrado en reposo** (Firebase Firestore)
- **Validación de entrada** en frontend y backend
- **Sanitización de datos** para prevenir inyecciones

### 📊 **Recopilación de Información Personal**
- **Datos de identificación**: Nombre, email, teléfono
- **Información médica**: Historial clínico, medicamentos, alergias
- **Datos de contacto**: Dirección, contacto de emergencia
- **Preferencias**: Configuraciones de privacidad y notificaciones

---

## 🔒 Aviso de Privacidad y Confidencialidad

### 📜 **Cumplimiento Legal**
Este sistema cumple con las siguientes normativas mexicanas:

- **LFPDPPP**: Ley Federal de Protección de Datos Personales en Posesión de los Particulares
- **NOM-004-SSA3-2012**: Norma Oficial Mexicana para el Expediente Clínico
- **Código Penal Federal**: Artículos relacionados con protección de datos

### 🎯 **Finalidad del Tratamiento**
La información recopilada se utiliza exclusivamente para:
- **Atención médica** y registro de expediente clínico
- **Mejora de servicios** de salud
- **Comunicación** con el paciente
- **Cumplimiento** de obligaciones legales

### 🔐 **Medidas de Confidencialidad**
- **Acceso restringido** solo a personal autorizado
- **Cifrado de extremo a extremo** para todos los datos
- **Auditoría continua** de accesos y modificaciones
- **Retención segura** según normativas legales

---

## ⚖️ Deslinde de Responsabilidad Legal

### 📋 **Términos de Uso del Software**
- El software se proporciona "tal como está" sin garantías expresas o implícitas
- La institución no se responsabiliza por daños derivados del uso del sistema
- El usuario es responsable de mantener la confidencialidad de sus credenciales
- Se prohíbe el uso no autorizado o malicioso de la plataforma

### 🚨 **Limitaciones de Responsabilidad**
- **No garantizamos** disponibilidad 100% del servicio
- **No nos responsabilizamos** por pérdida de datos por mal uso del usuario
- **El usuario asume** la responsabilidad de reportar incidentes de seguridad
- **La institución se reserva** el derecho de suspender cuentas por violaciones

### 📞 **Contacto Legal**
- **Responsable Legal**: [Nombre del responsable]
- **Email**: legal@institucion.com
- **Teléfono**: [Número de contacto]
- **Dirección**: [Dirección física de la institución]

---

## 🛡️ Lineamientos de Seguridad de la Información

### 🔑 **Control de Acceso**

#### **Autenticación Multi-Factor**
- **Verificación por email** obligatoria
- **Tokens JWT** con expiración automática
- **Sesiones seguras** con cookies HttpOnly
- **Detección de dispositivos** no reconocidos

#### **Autorización Basada en Roles**
- **Pacientes**: Acceso a su propia información
- **Médicos**: Acceso a expedientes asignados
- **Administradores**: Acceso completo al sistema
- **Auditores**: Solo lectura de logs y reportes

### 🔐 **Políticas de Contraseñas**

#### **Requisitos Obligatorios**
- **Longitud mínima**: 8 caracteres
- **Complejidad**: Mayúsculas, minúsculas, números y símbolos
- **Prohibidas**: Contraseñas comunes del diccionario
- **Rotación**: Cambio obligatorio cada 90 días

#### **Gestión Segura**
- **Almacenamiento**: Hash con salt único (Firebase Auth)
- **Historial**: No reutilización de últimas 5 contraseñas
- **Recuperación**: Proceso seguro de reset por email
- **Bloqueo**: Desactivación tras 5 intentos fallidos

### 🔍 **Acceso y Validación de Datos**

#### **Validación de Entrada**
- **Frontend**: Validación en tiempo real con JavaScript
- **Backend**: Verificación estricta con Express.js
- **Sanitización**: Limpieza de caracteres maliciosos
- **Tipos de datos**: Verificación de formato y rango

#### **Prevención de Vulnerabilidades**
- **XSS**: Content Security Policy (CSP) configurado
- **CSRF**: Tokens de protección en formularios
- **Inyección SQL**: Uso de consultas parametrizadas
- **Clickjacking**: Headers X-Frame-Options

### 🖥️ **Seguridad en el Servidor**

#### **Configuración de Seguridad**
- **Helmet.js**: Headers de seguridad HTTP
- **HTTPS**: Certificados SSL/TLS obligatorios
- **CORS**: Configuración restrictiva de orígenes
- **Rate Limiting**: Protección contra ataques DDoS

#### **Monitoreo y Logging**
- **Logs de acceso**: Registro de todas las peticiones
- **Logs de seguridad**: Eventos de autenticación y autorización
- **Alertas automáticas**: Notificaciones por actividad sospechosa
- **Retención**: Almacenamiento seguro por 3 años

---

## 🏗️ Arquitectura Técnica

### 🛠️ **Stack Tecnológico**
- **Backend**: Node.js + Express.js
- **Autenticación**: Firebase Authentication
- **Base de datos**: Firebase Firestore
- **Frontend**: HTML5 + CSS3 + JavaScript
- **Seguridad**: Helmet.js + Rate Limiting
- **Despliegue**: Render (Producción)

### 📁 **Estructura del Proyecto**
```
Salud1/
├── 📁 server/
│   └── firebaseAdmin.js          # Configuración Firebase
├── 📁 public/
│   ├── index.html                # Página principal
│   ├── panel.html                # Panel de usuario
│   ├── 📁 javascripts/           # Scripts del frontend
│   └── 📁 stylesheets/           # Estilos CSS
├── 📁 routes/
│   └── register.js               # Rutas de registro
├── 📁 secrets/
│   └── service-account.json      # Credenciales Firebase
├── 📁 logs/                      # Archivos de log
├── app.js                        # Servidor principal
├── package.json                  # Dependencias
└── SECURITY_POLICIES.md          # Políticas de seguridad
```

---

## 🚀 Instalación y Configuración

### 📋 **Prerrequisitos**
- Node.js (v14 o superior)
- Cuenta de Firebase
- Git

### ⚙️ **Configuración Local**

1. **Clonar el repositorio**
```bash
git clone [URL_DEL_REPOSITORIO]
cd Salud1
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp render.env.example .env
# Editar .env con tus credenciales
```

4. **Configurar Firebase**
- Crear proyecto en [Firebase Console](https://console.firebase.google.com)
- Habilitar Authentication y Firestore
- Descargar service-account.json
- Colocar en carpeta `secrets/`

5. **Ejecutar aplicación**
```bash
npm start
```

### 🌐 **Despliegue en Render**

1. **Configurar variables de entorno en Render**
2. **Conectar repositorio Git**
3. **Configurar build command**: `npm install`
4. **Configurar start command**: `npm start`

---

## 📊 Funcionalidades Implementadas

### 👤 **Gestión de Usuarios**
- ✅ Registro seguro con validación
- ✅ Login con autenticación robusta
- ✅ Perfil de usuario con datos médicos
- ✅ Logout seguro con limpieza de sesión

### 🔒 **Seguridad**
- ✅ Rate limiting por IP
- ✅ Validación de entrada
- ✅ Headers de seguridad HTTP
- ✅ Logging de eventos de seguridad
- ✅ Cookies seguras (HttpOnly, Secure)

### 📱 **Interfaz de Usuario**
- ✅ Diseño responsive y moderno
- ✅ Formularios con validación en tiempo real
- ✅ Modal de aviso de privacidad
- ✅ Indicadores de seguridad visuales

---

## 📈 Métricas de Seguridad

### 🛡️ **Protección Implementada**
- **Rate Limiting**: 100 req/15min (general), 5 req/15min (login)
- **Sesiones**: 5 días de duración con renovación automática
- **Logs**: Retención de 3 años para auditoría
- **Cifrado**: AES-256 para datos en reposo, TLS 1.3 en tránsito

### 📊 **Monitoreo Continuo**
- **Intentos de login fallidos**: Registrados y alertados
- **Accesos sospechosos**: Detección automática
- **Actividad de usuarios**: Logs detallados
- **Rendimiento del servidor**: Monitoreo en tiempo real

---

## 🔧 Configuración de Seguridad

### ⚙️ **Variables de Entorno Requeridas**
```env
# Configuración de Firebase
FIREBASE_PROJECT_ID=tu-proyecto
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@tu-proyecto.iam.gserviceaccount.com

# Configuración de seguridad
NODE_ENV=production
SESSION_COOKIE_DAYS=5
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX=5
SIGNUP_RATE_LIMIT_MAX=3

# Configuración de logging
LOG_LEVEL=info
SECURITY_LOG_RETENTION_DAYS=1095
```

---

## 📞 Contacto y Soporte

### 🆘 **Soporte Técnico**
- **Email**: soporte@institucion.com
- **Teléfono**: [Número de soporte]
- **Horario**: Lunes a Viernes, 8:00 AM - 6:00 PM

### 🔒 **Reporte de Vulnerabilidades**
- **Email**: security@institucion.com
- **Proceso**: Reporte confidencial
- **Tiempo de respuesta**: 24 horas para críticas

### 📧 **Responsable de Datos**
- **Email**: datos@institucion.com
- **Teléfono**: [Número de contacto]
- **Dirección**: [Dirección física]

---

## 📄 Licencia y Términos

### 📜 **Licencia de Software**
Este software está desarrollado para uso interno de la institución de salud y está sujeto a las políticas de seguridad y privacidad establecidas.

### ⚖️ **Términos de Uso**
- Uso exclusivo para personal médico autorizado
- Prohibida la redistribución sin autorización
- Cumplimiento obligatorio de políticas de seguridad
- Reporte inmediato de vulnerabilidades encontradas

---

## 🏆 Cumplimiento y Certificaciones

### ✅ **Normativas Cumplidas**
- **LFPDPPP**: Ley Federal de Protección de Datos Personales
- **NOM-004-SSA3-2012**: Expediente Clínico Electrónico
- **ISO 27001**: Gestión de Seguridad de la Información
- **NIST Cybersecurity Framework**: Mejores prácticas de ciberseguridad

### 🔍 **Auditorías de Seguridad**
- **Penetration Testing**: Pruebas de penetración trimestrales
- **Code Review**: Revisión de código de seguridad
- **Vulnerability Assessment**: Evaluación de vulnerabilidades mensual
- **Compliance Audit**: Auditoría de cumplimiento anual

---

## 📚 Documentación Adicional

- [Políticas de Seguridad Detalladas](./SECURITY_POLICIES.md)
- [Guía de Despliegue](./VERCEL_DEPLOY.md)
- [Configuración de Render](./render.env.example)
- [Manual de Usuario](./docs/USER_MANUAL.md)

---

## 🎓 Información Académica

**Proyecto desarrollado para**: [Nombre de la Clase/Curso]  
**Institución**: [Nombre de la Universidad]  
**Equipo**: [Nombres de los integrantes]  
**Profesor**: [Nombre del profesor]  
**Fecha**: [Fecha de entrega]  
**Semestre**: [Semestre actual]  

---

<div align="center">

### 🏥 **Sistema de Gestión Médica Salud1** 🏥

**Desarrollado con las más altas medidas de seguridad para el sector salud**

[![Security](https://img.shields.io/badge/Security-High-green.svg)](./SECURITY_POLICIES.md)
[![Compliance](https://img.shields.io/badge/Compliance-LFPDPPP-blue.svg)](./SECURITY_POLICIES.md)
[![Firebase](https://img.shields.io/badge/Firebase-Authentication-orange.svg)](https://firebase.google.com)
[![Node.js](https://img.shields.io/badge/Node.js-Express-green.svg)](https://nodejs.org)

</div>
