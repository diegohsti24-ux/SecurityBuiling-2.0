import registro from "../models/registros.js"

export async function resgistroNuevo({nombre,apellidos,correo}) {
    try{
        const nuevoRegistro = new registro({nombre,apellidos,correo})
        const respuestaMongo = await nuevoRegistro.save()
        console.log("resgistro guardado")
    }
    catch(err){
        console.log("error al guardar el resgistro"+ err)
    }
}
