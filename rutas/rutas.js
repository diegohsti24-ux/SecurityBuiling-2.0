import {Router} from "express"
import QRCode from 'qrcode'
import Registro from '../models/registros.js'
const router= Router()

router.get("/",(req,res)=>{
    res.render("index")
})

router.get("/registro",(req,res)=>{
    res.render("registro.ejs")
})

// Endpoint tradicional que acepta POST desde el formulario (sigue existiendo)
router.post("/registro",(req,res)=>{
    console.log(req.body)
    res.send("registro recibido")
})

// API: generar QR en servidor, guardar registro y devolver dataURL
router.post('/api/registro', async (req, res) => {
    try {
        const { nombre, apellidos, area } = req.body
        if (!nombre || !apellidos || !area) return res.status(400).json({ error: 'Faltan datos' })

        const payload = { nombre, apellidos, area, fecha: new Date().toISOString() }
        const text = JSON.stringify(payload)

        // Generar dataURL PNG
        const dataUrl = await QRCode.toDataURL(text, { width: 400 })

        // Guardar en Mongo
        const nuevo = new Registro({ nombre, apellidos, area, qr: dataUrl })
        const saved = await nuevo.save()

        return res.json({ ok: true, id: saved._id, qr: dataUrl })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ error: 'Error interno' })
    }
})

router.get("/monitoreo",(req,res)=>{
    res.render("monitoreo.ejs")
})

router.get("/nosotros",(req,res)=>{
    res.render("nosotros.ejs")
})

router.get("/reportes",(req,res)=>{
    res.render("reportes.ejs")
})

router.get("/gestion",(req,res)=>{
    res.render("monitoreo.ejs")
})

export default router