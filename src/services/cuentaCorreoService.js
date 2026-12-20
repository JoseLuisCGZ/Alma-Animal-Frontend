import { solicitarApi } from './apiService'
export function solicitarEnlace(correo) {
  return solicitarApi('/auth/correo/solicitar', {method:'POST', body:{correo:correo.trim().toLowerCase()}})
}
export function confirmarCuenta(token, contrasena) {
  return solicitarApi('/auth/correo/confirmar', {method:'POST', body:{token,contrasena}})
}
