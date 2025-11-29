import express from "express"
import rutas from "./rutas/rutas.js"
import apiEmpleados from "./routes/apiEmpleados.js"
import{registroBD} from "./bd/bd.js"

async function conexionBD() {
    try {
        await registroBD()
        console.log('✅ Conexión a MongoDB Atlas establecida exitosamente')
    } catch (error) {
        console.error('❌ Error al conectar con MongoDB Atlas:', error)
        console.log('⚠️  Continuando con almacenamiento local temporal')
        // No terminar el proceso, continuar sin MongoDB
    }
}

const app= express()
conexionBD()
app.set('view engine','ejs')
app.use(express.urlencoded({extended:true}))
app.use(express.json({ limit: '1mb' }))
// Servir archivos estáticos desde /css (p. ej. /css/estilo.css) y /js
app.use('/css', express.static('css'))
app.use('/js', express.static('js'))
app.use("/api", apiEmpleados)
app.use("/",rutas)
app.use((req,res,next)=>{
    res.status(404).render("404")
})

const port=process.env.PORT || 3000
const isProduction = process.env.NODE_ENV === 'production'

// Manejo de errores del proceso
process.on('uncaughtException', (err) => {
    console.error('❌ Excepción no capturada:', err);
    if (isProduction) {
        process.exit(1); // En producción, terminar el proceso para que Render lo reinicie
    }
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Promesa rechazada no manejada en:', promise, 'razón:', reason);
    if (isProduction) {
        process.exit(1); // En producción, terminar el proceso para que Render lo reinicie
    }
});

// Manejo de señales del sistema para graceful shutdown
process.on('SIGTERM', () => {
    console.log('🔄 Recibida señal SIGTERM, cerrando servidor gracefully...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🔄 Recibida señal SIGINT, cerrando servidor gracefully...');
    if (!isProduction) {
        console.log('⚡ Modo desarrollo: Reinicio manual requerido');
        process.exit(0);
    }
});

app.listen(port,function(){
    const serverUrl = isProduction ? `https://securitybuilding-app.onrender.com` : `http://localhost:${port}`;
    console.log("🚀 Servidor SecurityBuilding iniciado exitosamente");
    console.log("🌐 URL:", serverUrl);
    console.log("📊 Estado del servidor: ACTIVO");
    console.log("🔧 Modo:", isProduction ? 'PRODUCCIÓN' : 'DESARROLLO');
    console.log("⚡ Puerto:", port);
});