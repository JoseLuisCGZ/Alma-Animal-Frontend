import { solicitarApi } from './apiService'

function cuerpo(datos) {
  return { codigo: String(datos.codigo ?? '').trim().toUpperCase(), porcentaje: Number(datos.porcentaje),
    activo: datos.activo === true, fechaInicio: datos.fechaInicio || null, fechaFin: datos.fechaFin || null }
}
export function obtenerDescuentos() {
  return solicitarApi('/descuentos', { autenticada: true })
}
export function crearDescuento(datos) {
  return solicitarApi('/descuentos', { autenticada: true, method: 'POST', body: cuerpo(datos) })
}
export function actualizarDescuento(id, datos) {
  return solicitarApi(`/descuentos/${encodeURIComponent(id)}`, { autenticada: true, method: 'PUT', body: cuerpo(datos) })
}
export function desactivarDescuento(id) {
  return solicitarApi(`/descuentos/${encodeURIComponent(id)}`, { autenticada: true, method: 'DELETE' })
}
