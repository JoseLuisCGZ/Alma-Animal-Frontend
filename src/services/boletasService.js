import { solicitarApi } from './apiService'
import { obtenerPedidos } from './pedidosService'

// Se mantiene el nombre anterior para las vistas heredadas.
export const obtenerBoletas = obtenerPedidos
export function obtenerBoletaPorId(id) {
  return solicitarApi(`/boletas/${encodeURIComponent(id)}`, { autenticada: true })
}
export function cambiarEstadoBoleta(id, estado) {
  return solicitarApi(`/boletas/${encodeURIComponent(id)}/estado`, { autenticada: true, method: 'PATCH', body: { estado } })
}
export function actualizarSeguimiento(id, codigoSeguimiento) {
  return solicitarApi(`/boletas/${encodeURIComponent(id)}/seguimiento`, { autenticada: true, method: 'PATCH', body: { codigoSeguimiento: codigoSeguimiento.trim() } })
}
