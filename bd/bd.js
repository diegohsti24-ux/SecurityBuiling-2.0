//mongodb+srv://diegohs1838:DiegoHS@baquen1.vj3l3hy.mongodb.net/?retryWrites=true&w=majority&appName=baquen1
import mongoose from "mongoose"

// Conexión persistente
let isConnected = false;

export async function registroBD() {
    if (isConnected) return;
    
    // Configuración de conexión con opciones optimizadas
    const connectionOptions = {
        serverSelectionTimeoutMS: 10000, // 10 segundos timeout
        socketTimeoutMS: 45000, // 45 segundos socket timeout
        retryWrites: true,
        maxPoolSize: 10
    };
    
    const connectionString = process.env.MONGODB_URI || "mongodb+srv://diegohs1838:DiegoHS@baquen1.vj3l3hy.mongodb.net/securitybuilding";
    
    try {
        console.log("🔄 Intentando conectar a MongoDB Atlas...");
        await mongoose.connect(connectionString, connectionOptions);
        isConnected = true;
        console.log("✅ Conexión establecida con MongoDB Atlas exitosamente");
    } catch (err) {
        console.error("❌ Error al conectar a MongoDB Atlas:", err.message);
        console.error("💡 Posibles causas:");
        console.error("   - Verifica que tu IP esté autorizada en MongoDB Atlas");
        console.error("   - Verifica las credenciales de la base de datos");
        console.error("   - Verifica tu conexión a internet");
        console.error("   - El clúster de MongoDB Atlas puede estar inactivo");
        
        // No lanzar error para permitir funcionamiento con localStorage
        console.log("⚠️  Continuando sin MongoDB Atlas - usando almacenamiento local");
        return false;
    }
}

// Definir el esquema y modelo de empleado
const empleadoSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    nombre: { type: String, required: true },
    apellidos: { type: String, required: true },
    cedula: { type: String }, // Campo para cédula
    area: { type: String, required: true },
    cargo: { type: String }, // Campo para cargo del empleado
    telefono: { type: String }, // Campo para teléfono
    password: { type: String, required: true },
    foto: { type: String }, // Base64 de la imagen
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Empleado = mongoose.models.Empleado || mongoose.model("Empleado", empleadoSchema);

// Definir el esquema para registros de accesos
const accesoEmpleadoSchema = new mongoose.Schema({
    empleadoId: { type: String, required: true },
    nombre: { type: String, required: true },
    apellidos: { type: String, required: true },
    area: { type: String, required: true },
    tipo: { type: String, required: true, enum: ['entrada', 'salida'] },
    fecha: { type: String, required: true }, // Fecha en formato DD/MM/YYYY
    hora: { type: String, required: true }, // Hora en formato HH:MM
    timestamp: { type: Date, default: Date.now }
});

const AccesoEmpleado = mongoose.models.AccesoEmpleado || mongoose.model("AccesoEmpleado", accesoEmpleadoSchema);

// Función para guardar un registro en Mongo Atlas
export async function guardarEmpleado(data) {
    try {
        const connected = await registroBD(); // Asegura conexión
        
        if (connected === false || !isConnected) {
            console.log("⚠️ MongoDB no disponible - no se puede guardar en el servidor");
            throw new Error("Base de datos no disponible");
        }
        
        console.log("Guardando empleado en MongoDB:", data);
        const empleado = new Empleado(data);
        const resultado = await empleado.save();
        console.log("Empleado guardado exitosamente en MongoDB:", resultado);
        return resultado;
    } catch (err) {
        console.error("Error al guardar empleado en MongoDB:", err);
        throw err;
    }
}

// Función para actualizar un empleado en Mongo Atlas
export async function actualizarEmpleado(id, data) {
    try {
        await registroBD(); // Asegura conexión
        console.log("🔍 Actualizando empleado con ID:", id, typeof id);
        console.log("📝 Nuevos datos:", data);
        
        // Convertir ID a número para asegurar compatibilidad
        const numericId = Number(id);
        console.log("🔢 ID convertido:", numericId);
        
        // Crear objeto de actualización solo con campos que existen en data
        const updateData = {};
        if (data.nombre) updateData.nombre = data.nombre;
        if (data.apellidos) updateData.apellidos = data.apellidos;
        if (data.cedula) updateData.cedula = data.cedula;
        if (data.area) updateData.area = data.area;
        if (data.cargo) updateData.cargo = data.cargo;
        if (data.telefono) updateData.telefono = data.telefono;
        if (data.foto) updateData.foto = data.foto;
        
        console.log("📋 Campos a actualizar:", updateData);
        
        // Agregar timestamp de actualización
        updateData.updatedAt = new Date();
        
        const resultado = await Empleado.findOneAndUpdate(
            { id: numericId },
            updateData,
            { new: true, runValidators: true }
        );
        console.log("💾 Empleado actualizado en BD:", resultado);
        return resultado;
    } catch (err) {
        console.error("❌ Error al actualizar empleado:", err);
        throw err;
    }
}

// Función para eliminar un empleado en Mongo Atlas
export async function eliminarEmpleado(id) {
    try {
        await registroBD(); // Asegura conexión
        console.log("Eliminando empleado con ID:", id);
        const resultado = await Empleado.findOneAndDelete({ id: Number(id) });
        console.log("Empleado eliminado:", resultado);
        return resultado;
    } catch (err) {
        console.error("Error al eliminar empleado:", err);
        throw err;
    }
}

// === FUNCIONES PARA REGISTROS DE ACCESOS ===

// Función para registrar entrada/salida de empleado
export async function registrarAcceso(data) {
    try {
        const connected = await registroBD(); // Asegura conexión
        
        if (connected === false || !isConnected) {
            console.log("⚠️ MongoDB no disponible - no se puede registrar acceso en el servidor");
            throw new Error("Base de datos no disponible");
        }
        
        console.log("Registrando acceso en MongoDB:", data);
        const acceso = new AccesoEmpleado(data);
        const resultado = await acceso.save();
        console.log("Acceso registrado exitosamente en MongoDB:", resultado);
        return resultado;
    } catch (err) {
        console.error("Error al registrar acceso en MongoDB:", err);
        throw err;
    }
}

// Función para obtener accesos de un empleado
export async function obtenerAccesosEmpleado(empleadoId, fecha = null) {
    try {
        await registroBD(); // Asegura conexión
        
        let filtro = { empleadoId: empleadoId };
        if (fecha) {
            filtro.fecha = fecha;
        }
        
        const accesos = await AccesoEmpleado.find(filtro).sort({ timestamp: -1 });
        console.log("Accesos obtenidos:", accesos);
        return accesos;
    } catch (err) {
        console.error("Error al obtener accesos:", err);
        throw err;
    }
}

// Función para obtener todos los accesos (para admin)
export async function obtenerTodosLosAccesos(fecha = null) {
    try {
        await registroBD(); // Asegura conexión
        
        let filtro = {};
        if (fecha) {
            filtro.fecha = fecha;
        }
        
        const accesos = await AccesoEmpleado.find(filtro).sort({ timestamp: -1 });
        console.log("Todos los accesos obtenidos:", accesos.length);
        return accesos;
    } catch (err) {
        console.error("Error al obtener todos los accesos:", err);
        throw err;
    }
}

// Función para obtener el último acceso de un empleado en una fecha
export async function obtenerUltimoAcceso(empleadoId, fecha) {
    try {
        await registroBD(); // Asegura conexión
        
        const ultimoAcceso = await AccesoEmpleado.findOne({ 
            empleadoId: empleadoId,
            fecha: fecha
        }).sort({ timestamp: -1 });
        
        return ultimoAcceso;
    } catch (err) {
        console.error("Error al obtener último acceso:", err);
        throw err;
    }
}

// Función para obtener todos los empleados
export async function obtenerTodosLosEmpleados() {
    try {
        await registroBD(); // Asegura conexión
        console.log("🔍 Obteniendo todos los empleados de MongoDB...");
        
        const empleados = await Empleado.find({}).sort({ id: 1 });
        console.log(`📊 Total de empleados encontrados: ${empleados.length}`);
        return empleados;
    } catch (err) {
        console.error("Error al obtener todos los empleados:", err);
        throw err;
    }
}

// Función para obtener un empleado por ID
export async function obtenerEmpleadoPorId(id) {
    try {
        await registroBD(); // Asegura conexión
        console.log("Buscando empleado con ID:", id);
        
        const empleado = await Empleado.findOne({ id: Number(id) });
        console.log("Empleado encontrado:", empleado);
        return empleado;
    } catch (err) {
        console.error("Error al obtener empleado por ID:", err);
        throw err;
    }
}

