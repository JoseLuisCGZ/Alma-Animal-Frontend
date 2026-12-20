import { solicitarApi } from './apiService'
export async function registrarCliente(datos) {
  const cuerpo = {
    nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(),
    correo: datos.correo.trim().toLowerCase(), contrasena: datos.contrasena
  }
  const resultado = await solicitarApi('/auth/codigo/iniciar', {method:'POST',body:cuerpo})
  if (!/^[A-Za-z0-9_-]{43}$/.test(resultado?.desafio || '')) throw new Error('El servidor no confirmó el inicio del registro.')
  return resultado
}

export function confirmarRegistro(desafio,codigo) {
  return solicitarApi('/auth/codigo/confirmar',{method:'POST',body:{desafio,codigo}})
}
export function reenviarCodigoRegistro(desafio) {
  return solicitarApi('/auth/codigo/reenviar',{method:'POST',body:{desafio}})
}
