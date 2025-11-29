# SecurityBuilding - Sistema de Gestión de Personal

Sistema completo de gestión de personal con acceso biométrico y monitoreo en tiempo real.

## 🚀 Deployment en Render

### Configuración Automática
Este proyecto está configurado para deployment automático en Render.com

### Variables de Entorno Requeridas
En Render, configura estas variables de entorno:

```
NODE_ENV=production
MONGODB_URI=mongodb+srv://diegohs1838:DiegoHS@baquen1.vj3l3hy.mongodb.net/securitybuilding
PORT=10000
```

### Comandos de Build
- **Build Command**: `npm install`
- **Start Command**: `npm start`

## 🔧 Desarrollo Local

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Ejecutar en modo producción
npm start
```

## 📋 Funcionalidades

- ✅ Panel de administración (DiegoH.S / 1838)
- ✅ Registro rápido de empleados
- ✅ Sistema de entrada/salida
- ✅ Monitoreo en tiempo real
- ✅ Generación de códigos QR
- ✅ Reportes y estadísticas
- ✅ Integración con MongoDB Atlas

## 🌐 URLs

- **Producción**: https://securitybuilding-app.onrender.com
- **Desarrollo**: http://localhost:3000

## 👤 Credenciales de Admin

- **Usuario**: DiegoH.S
- **Contraseña**: 1838

## 📊 Base de Datos

MongoDB Atlas configurado con colecciones:
- `empleados`: Información de personal
- `accesoempleados`: Registros de entrada/salida