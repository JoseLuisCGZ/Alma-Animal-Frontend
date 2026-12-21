import { solicitarApi } from './apiService'
export async function iniciarSesion(correo, contrasena) {
  const datos = await solicitarApi('/auth/login', {method:'POST',body:{correo:correo.trim().toLowerCase(),contrasena}})
  if (!datos?.usuario || !Number.isFinite(datos.expiraEn)) throw new Error('El servidor no devolvió una sesión válida.')
  return datos
}
