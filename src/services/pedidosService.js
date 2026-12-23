import { solicitarApi } from './apiService'
import { itemsPedido } from '../utils/variantesCarrito'
import { datosAceptacion } from '../utils/condicionesCompra'

export function obtenerPedidos() {
  return solicitarApi('/boletas', { autenticada: true })
}
export function obtenerMisPedidos() {
  return solicitarApi('/boletas/mias', { autenticada: true })
}
// Una clave por intento y cuenta, conservada al recargar esta pestaña.
// No se guardan datos de contacto, dirección, tokens ni contenido del pedido.
const claveValida = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v)
const espacioSolicitud = id => `almaAnimal_solicitud_${id}`
export function leerSolicitud(id) {
  if (!id) return null
  try { const v = sessionStorage.getItem(espacioSolicitud(id)); return claveValida(v) ? v : null }
  catch { return null }
}
export function asegurarSolicitud(id) {
  if (!id) throw new Error('Inicia sesión para preparar el pedido.')
  const anterior = leerSolicitud(id)
  if (anterior) return anterior
  const clave = globalThis.crypto.randomUUID()
  try {
    sessionStorage.setItem(espacioSolicitud(id), clave)
    if (leerSolicitud(id) !== clave) throw new Error('No se pudo guardar la clave')
  } catch { throw new Error('Habilita el almacenamiento de esta pestaña antes de continuar al pago.') }
  return clave
}
export function retirarSolicitud(id, clave) {
  try { if (leerSolicitud(id) === clave) sessionStorage.removeItem(espacioSolicitud(id)) } catch { /* La consulta segura sigue disponible. */ }
}
export function recuperarPedido(clave) {
  if (!claveValida(clave)) throw new Error('Clave de solicitud inválida.')
  return solicitarApi(`/boletas/mias/solicitud/${encodeURIComponent(clave)}`, { autenticada: true })
}

export function crearPedido(datosPedido, solicitudId) {
  if (!claveValida(solicitudId)) throw new Error('Clave de solicitud inválida.')
  return itemsPedido(datosPedido.productos).then(items=>{
  const cuerpo = {
    clienteNombre: datosPedido.cliente.nombre.trim(),
    clienteCorreo: datosPedido.cliente.correo.trim(),
    clienteTelefono: String(datosPedido.cliente.telefono ?? '').trim() || null,
    envioRegion: datosPedido.envio.region,
    envioComuna: datosPedido.envio.comuna,
    envioDireccion: datosPedido.envio.direccion.trim(),
    items,
    cupon: String(datosPedido.cupon ?? '').trim().toUpperCase() || null,
    solicitudId,
    ...datosAceptacion(datosPedido)
  }
  return solicitarApi('/boletas', { autenticada: true, method: 'POST', body: cuerpo })
  })
}
