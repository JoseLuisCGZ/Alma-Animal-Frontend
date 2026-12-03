import { normalizarRun } from '../utils/validacionesRegistro'
import { solicitarApi } from './apiService'
export async function registrarCliente(datos) {
  const cuerpo = {run:normalizarRun(datos.run),nombre:datos.nombre.trim(),apellidos:datos.apellidos.trim(),correo:datos.correo.trim().toLowerCase(),contrasena:datos.contrasena,telefono:String(datos.telefono??'').trim()||null,fechaNacimiento:datos.fechaNacimiento||null,region:datos.region||null,comuna:datos.comuna||null,direccion:String(datos.direccion??'').trim()||null}
  const resultado=await solicitarApi('/auth/registro',{method:'POST',body:cuerpo})
  if(!resultado?.id) throw new Error('El servidor no confirmó la creación de la cuenta.')
  return resultado
}
