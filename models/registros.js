import mongoose from 'mongoose'

const registrosSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  apellidos: { type: String, required: true, trim: true },
  area: { type: String, required: true, trim: true },
  qr: { type: String, required: false }, // guardaremos dataURL (base64) del PNG
  createdAt: { type: Date, default: Date.now }
})

const Registro = mongoose.model('Registro', registrosSchema)

export default Registro