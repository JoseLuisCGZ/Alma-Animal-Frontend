import { solicitarApi } from './apiService'
export async function registrarCliente(datos) {
  const cuerpo = {
    nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(),
    correo: datos.correo.trim().toLowerCase(), contrasena: datos.contrasena
  }
  const resultado = await solicitarApi('/auth/registro', {method:'POST',body:cuerpo})
  if (!resultado?.id) throw new Error('El servidor no confirmó la creación de la cuenta.')
  return resultado
}
