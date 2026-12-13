import { obtenerToken } from './sesionService'

export const API_BASE = (import.meta.env.VITE_SPRING_API_URL || 'http://localhost:8080').replace(/\/+$/, '')

export async function solicitarApi(ruta, { autenticada = false, method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  const multipart = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json'
  if (autenticada) {
    const token = obtenerToken()
    if (!token) throw new Error('Debes iniciar sesión para realizar esta operación.')
    headers.Authorization = `Bearer ${token}`
  }
  let respuesta
  try {
    respuesta = await fetch(`${API_BASE}/api/v1${ruta}`, {
      method, headers, ...(body !== undefined ? { body: multipart ? body : JSON.stringify(body) } : {})
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba que Spring Boot esté iniciado.')
  }
  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    const mensaje = respuesta.status === 401 ? 'Debes iniciar sesión nuevamente.' :
      respuesta.status === 403 ? 'No tienes permisos para realizar esta operación.' :
      `Error del servidor (${respuesta.status}).`
    const error = new Error(datos?.error || mensaje)
    error.status = respuesta.status
    throw error
  }
  if (respuesta.status !== 204 && datos === null) throw new Error('El servidor no devolvió datos válidos.')
  return datos
}
