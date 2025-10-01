#!/bin/bash

# Script de despliegue para Vercel
echo "🚀 Iniciando despliegue a Vercel..."

# Verificar que Vercel CLI esté instalado
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI no está instalado. Instalando..."
    npm install -g vercel
fi

# Verificar que estemos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ No se encontró package.json. Asegúrate de estar en el directorio del proyecto."
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Verificar que los archivos necesarios existan
echo "🔍 Verificando archivos necesarios..."
required_files=("vercel.json" "api/index.js" "app.js")
for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        echo "❌ Archivo requerido no encontrado: $file"
        exit 1
    fi
done

echo "✅ Todos los archivos requeridos están presentes"

# Desplegar a Vercel
echo "🚀 Desplegando a Vercel..."
vercel --prod

echo "✅ Despliegue completado!"
echo "📝 Recuerda configurar las variables de entorno en el dashboard de Vercel:"
echo "   - NODE_ENV=production"
echo "   - Variables de Firebase (ver VERCEL_DEPLOY.md)"
echo "   - Variables de rate limiting"
