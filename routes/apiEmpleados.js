import express from "express";
import { guardarEmpleado, actualizarEmpleado, eliminarEmpleado as eliminarEmpleadoBD, registrarAcceso, obtenerAccesosEmpleado, obtenerTodosLosAccesos, obtenerUltimoAcceso, obtenerEmpleadoPorId, obtenerTodosLosEmpleados } from "../bd/bd.js";

const router = express.Router();

// Endpoint para obtener todos los empleados
router.get("/empleados", async (req, res) => {
	try {
		console.log("🔍 === RECIBIENDO PETICIÓN GET /api/empleados (TODOS) ===");
		
		const empleados = await obtenerTodosLosEmpleados();
		
		console.log("📊 Empleados encontrados en MongoDB:", empleados.length);
		res.status(200).json({ ok: true, empleados: empleados, total: empleados.length });
	} catch (err) {
		console.error("Error en GET /api/empleados:", err);
		res.status(500).json({ error: "No se pudieron obtener los empleados", detalles: err.message });
	}
});

// Endpoint para obtener un empleado específico por ID
router.get("/empleados/:id", async (req, res) => {
	try {
		console.log("Recibiendo petición GET /api/empleados/:id");
		console.log("ID:", req.params.id);
		
		const empleado = await obtenerEmpleadoPorId(req.params.id);
		
		if (!empleado) {
			return res.status(404).json({ error: "Empleado no encontrado" });
		}
		
		console.log("Empleado encontrado:", empleado);
		res.status(200).json(empleado);
	} catch (err) {
		console.error("Error en GET /api/empleados/:id:", err);
		res.status(500).json({ error: "No se pudo obtener el empleado", detalles: err.message });
	}
});

router.post("/empleados", async (req, res) => {
	try {
		console.log("🔥 === RECIBIENDO PETICIÓN POST /api/empleados ===");
		console.log("📝 Datos recibidos:", JSON.stringify(req.body, null, 2));
		
		// Validar que todos los campos estén presentes y no vacíos
		const { id, nombre, apellidos, area, password, foto } = req.body;
		if (!id || !nombre || !apellidos || !area || !password) {
			return res.status(400).json({ error: "Todos los campos son requeridos" });
		}
		
		const resultado = await guardarEmpleado(req.body);
		
		console.log("Resultado guardado:", resultado);
		res.status(201).json({ ok: true, id: resultado._id, mensaje: "Empleado registrado exitosamente" });
	} catch (err) {
		console.error("Error en endpoint /api/empleados:", err);
		res.status(500).json({ error: "No se pudo guardar el registro", detalles: err.message });
	}
});

// Endpoint para actualizar empleado
router.put("/empleados/:id", async (req, res) => {
	try {
		console.log("🔥 === RECIBIENDO PETICIÓN PUT /api/empleados/:id ===");
		console.log("📝 ID recibido:", req.params.id, "Tipo:", typeof req.params.id);
		console.log("📝 Datos para actualizar:", JSON.stringify(req.body, null, 2));
		
		// Validar que al menos un campo esté presente para actualizar
		const { nombre, apellidos, area, foto } = req.body;
		if (!nombre && !apellidos && !area && !foto) {
			console.log("❌ Error: No se proporcionaron campos para actualizar");
			return res.status(400).json({ error: "Al menos un campo debe ser proporcionado para actualizar" });
		}
		
        console.log("📞 Llamando a actualizarEmpleado con ID:", req.params.id);
		const resultado = await actualizarEmpleado(req.params.id, req.body);
		
		console.log("📄 Resultado de actualizarEmpleado:", resultado);
		
		if (!resultado) {
			console.log("❌ Empleado no encontrado con ID:", req.params.id);
			return res.status(404).json({ error: "Empleado no encontrado" });
		}
		
		console.log("✅ Empleado actualizado exitosamente:", resultado);
		res.status(200).json({ ok: true, mensaje: "Empleado actualizado exitosamente", empleado: resultado });
	} catch (err) {
		console.error("Error en PUT /api/empleados/:id:", err);
		res.status(500).json({ error: "No se pudo actualizar el registro", detalles: err.message });
	}
});

// Endpoint para eliminar empleado
router.delete("/empleados/:id", async (req, res) => {
	try {
		console.log("Recibiendo petición DELETE /api/empleados/:id");
		console.log("ID:", req.params.id);
		
		const resultado = await eliminarEmpleadoBD(req.params.id);
		
		console.log("Empleado eliminado:", resultado);
		res.status(200).json({ ok: true, mensaje: "Empleado eliminado exitosamente" });
	} catch (err) {
		console.error("Error en DELETE /api/empleados/:id:", err);
		res.status(500).json({ error: "No se pudo eliminar el registro", detalles: err.message });
	}
});

// === ENDPOINTS PARA REGISTROS DE ACCESOS ===

// Endpoint para registrar entrada/salida
router.post("/accesos", async (req, res) => {
	try {
		console.log("Recibiendo petición POST /api/accesos");
		console.log("Datos recibidos:", req.body);
		
		// Validar que todos los campos estén presentes
		const { empleadoId, nombre, apellidos, area, tipo, fecha, hora } = req.body;
		if (!empleadoId || !nombre || !apellidos || !area || !tipo || !fecha || !hora) {
			return res.status(400).json({ error: "Todos los campos son requeridos" });
		}
		
		if (!['entrada', 'salida'].includes(tipo)) {
			return res.status(400).json({ error: "Tipo debe ser 'entrada' o 'salida'" });
		}
		
		const resultado = await registrarAcceso(req.body);
		
		console.log("Acceso registrado:", resultado);
		res.status(201).json({ ok: true, id: resultado._id, mensaje: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} registrada exitosamente` });
	} catch (err) {
		console.error("Error en endpoint /api/accesos:", err);
		res.status(500).json({ error: "No se pudo registrar el acceso", detalles: err.message });
	}
});

// Endpoint para obtener accesos de un empleado
router.get("/accesos/:empleadoId", async (req, res) => {
	try {
		console.log("Recibiendo petición GET /api/accesos/:empleadoId");
		console.log("Empleado ID:", req.params.empleadoId);
		
		const fecha = req.query.fecha; // Opcional: filtrar por fecha
		const accesos = await obtenerAccesosEmpleado(req.params.empleadoId, fecha);
		
		res.status(200).json({ ok: true, accesos: accesos });
	} catch (err) {
		console.error("Error en GET /api/accesos/:empleadoId:", err);
		res.status(500).json({ error: "No se pudieron obtener los accesos", detalles: err.message });
	}
});

// Endpoint para obtener último acceso de un empleado
router.get("/accesos/:empleadoId/ultimo", async (req, res) => {
	try {
		console.log("Recibiendo petición GET /api/accesos/:empleadoId/ultimo");
		console.log("Empleado ID:", req.params.empleadoId);
		
		const fecha = req.query.fecha || new Date().toLocaleDateString('es-ES');
		const ultimoAcceso = await obtenerUltimoAcceso(req.params.empleadoId, fecha);
		
		res.status(200).json({ ok: true, ultimoAcceso: ultimoAcceso });
	} catch (err) {
		console.error("Error en GET /api/accesos/:empleadoId/ultimo:", err);
		res.status(500).json({ error: "No se pudo obtener el último acceso", detalles: err.message });
	}
});

// Endpoint para obtener todos los accesos (admin)
router.get("/accesos", async (req, res) => {
	try {
		console.log("Recibiendo petición GET /api/accesos");
		
		const fecha = req.query.fecha; // Opcional: filtrar por fecha
		const accesos = await obtenerTodosLosAccesos(fecha);
		
		res.status(200).json({ ok: true, accesos: accesos });
	} catch (err) {
		console.error("Error en GET /api/accesos:", err);
		res.status(500).json({ error: "No se pudieron obtener los accesos", detalles: err.message });
	}
});

// Endpoint de prueba para verificar el estado actual de empleados en BD
router.get("/test/empleados", async (req, res) => {
	try {
		console.log("🧪 === ENDPOINT DE PRUEBA - Verificando empleados en BD ===");
		const empleados = await obtenerTodosLosEmpleados();
		console.log("📊 Total empleados en BD:", empleados.length);
		
		empleados.forEach((emp, index) => {
			console.log(`👤 Empleado ${index + 1}:`, {
				id: emp.id,
				tipo_id: typeof emp.id,
				nombre: emp.nombre,
				apellidos: emp.apellidos,
				area: emp.area,
				cargo: emp.cargo,
				cedula: emp.cedula,
				telefono: emp.telefono
			});
		});
		
		res.json({
			success: true,
			total: empleados.length,
			empleados: empleados.map(emp => ({
				id: emp.id,
				nombre: emp.nombre,
				apellidos: emp.apellidos,
				area: emp.area,
				cargo: emp.cargo,
				cedula: emp.cedula,
				telefono: emp.telefono
			}))
		});
	} catch (error) {
		console.error("❌ Error en test de empleados:", error);
		res.status(500).json({ error: error.message });
	}
});

// Endpoint de prueba específico para actualizar un empleado
router.put("/test/empleado/:id", async (req, res) => {
	try {
		console.log("🧪 === ENDPOINT DE PRUEBA DE ACTUALIZACIÓN ===");
		console.log("🆔 ID recibido:", req.params.id, "Tipo:", typeof req.params.id);
		console.log("📝 Body recibido:", JSON.stringify(req.body, null, 2));
		
		// Obtener empleado antes de la actualización
		const empleadoAntes = await obtenerEmpleadoPorId(req.params.id);
		console.log("👤 Empleado ANTES de actualizar:", empleadoAntes);
		
		// Realizar actualización
		const resultado = await actualizarEmpleado(req.params.id, req.body);
		console.log("📄 Resultado de actualización:", resultado);
		
		// Obtener empleado después de la actualización
		const empleadoDespues = await obtenerEmpleadoPorId(req.params.id);
		console.log("👤 Empleado DESPUÉS de actualizar:", empleadoDespues);
		
		res.json({
			success: !!resultado,
			empleado_antes: empleadoAntes,
			empleado_despues: empleadoDespues,
			resultado_actualizacion: resultado
		});
	} catch (error) {
		console.error("❌ Error en test de actualización:", error);
		res.status(500).json({ error: error.message, stack: error.stack });
	}
});

export default router;
