//mongodb+srv://diegohs1838:DiegoHS@baquen1.vj3l3hy.mongodb.net/?retryWrites=true&w=majority&appName=baquen1
import mongoose from "mongoose";
import apiEmpleados from "./apiEmpleados.js";

export async function registroBD(){
try{
	const registro1 = await mongoose.connect("mongodb+srv://diegohs1838:DiegoHS@baquen1.vj3l3hy.mongodb.net/?retryWrites=true&w=majority&appName=baquen1")
	//const registro1 = await mongoose.connect("moongodb://localhost:27017//bakquen1")
	console.log("conexion establecida con mongo de Atlas")
}
catch(err){
	console.log("Error"+err)
}
}

app.use(express.json());
app.use("/api", apiEmpleados);