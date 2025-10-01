# 🚀 Despliegue en Vercel - Sistema de Salud

## Configuración Requerida

### 1. Variables de Entorno en Vercel

Configura las siguientes variables en el dashboard de Vercel:

```bash
NODE_ENV=production
SESSION_COOKIE_DAYS=5
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX=5
SIGNUP_RATE_LIMIT_MAX=3
```

### 2. Firebase Service Account

Necesitas configurar las variables de Firebase en Vercel:

1. Ve a tu proyecto en Firebase Console
2. Genera una nueva clave de servicio
3. Configura estas variables en Vercel:

```bash
FIREBASE_PROJECT_ID=salud-eebfe
FIREBASE_PRIVATE_KEY_ID=tu_private_key_id
FIREBASE_PRIVATE_KEY=tu_private_key
FIREBASE_CLIENT_EMAIL=tu_client_email
FIREBASE_CLIENT_ID=tu_client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=tu_client_cert_url
```

### 3. Pasos para Desplegar

1. **Conecta tu repositorio a Vercel:**
   ```bash
   # Instala Vercel CLI
   npm i -g vercel
   
   # Login en Vercel
   vercel login
   
   # Despliega
   vercel
   ```

2. **Configura las variables de entorno:**
   - Ve al dashboard de Vercel
   - Selecciona tu proyecto
   - Ve a Settings > Environment Variables
   - Agrega todas las variables mencionadas arriba

3. **Configura el dominio (opcional):**
   - Ve a Settings > Domains
   - Agrega tu dominio personalizado

### 4. Estructura del Proyecto

```
salud1/
├── api/
│   └── index.js          # Punto de entrada para Vercel
├── public/               # Archivos estáticos
├── routes/              # Rutas de Express
├── server/              # Configuración del servidor
├── app.js              # Aplicación principal
├── vercel.json         # Configuración de Vercel
└── package.json        # Dependencias
```

### 5. Solución de Problemas Comunes

#### Error: "Cannot find module"
- Verifica que todas las dependencias estén en `package.json`
- Ejecuta `npm install` localmente para verificar

#### Error: "Firebase Admin not initialized"
- Verifica que las variables de Firebase estén configuradas
- Asegúrate de que el archivo `service-account.json` esté en `secrets/`

#### Error: "Rate limiting not working"
- Verifica que las variables de rate limiting estén configuradas
- Revisa los logs en Vercel Dashboard

### 6. Monitoreo

- **Logs**: Ve a Functions > Logs en Vercel Dashboard
- **Métricas**: Ve a Analytics para ver el rendimiento
- **Errores**: Revisa la sección de errores en el dashboard

### 7. Optimizaciones para Producción

- ✅ **Compresión**: Habilitada automáticamente
- ✅ **CDN**: Archivos estáticos servidos desde CDN
- ✅ **HTTPS**: Habilitado automáticamente
- ✅ **Rate Limiting**: Configurado para producción
- ✅ **Logging**: Configurado para monitoreo

## 🔧 Comandos Útiles

```bash
# Desplegar a producción
vercel --prod

# Ver logs en tiempo real
vercel logs

# Verificar configuración
vercel env ls

# Remover despliegue
vercel remove
```

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en Vercel Dashboard
2. Verifica las variables de entorno
3. Asegúrate de que Firebase esté configurado correctamente
4. Revisa que todas las dependencias estén instaladas
