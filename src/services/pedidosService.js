import { solicitarApi } from './apiService'

export function obtenerPedidos() {
  return solicitarApi('/boletas', { autenticada: true })
}
export function obtenerMisPedidos() {
  return solicitarApi('/boletas/mias', { autenticada: true })
}
export function crearPedido(datosPedido) {
  const cuerpo = {
    clienteNombre: datosPedido.cliente.nombre.trim(),
    clienteCorreo: datosPedido.cliente.correo.trim(),
    clienteTelefono: String(datosPedido.cliente.telefono ?? '').trim() || null,
    envioRegion: datosPedido.envio.region,
    envioComuna: datosPedido.envio.comuna,
    envioDireccion: datosPedido.envio.direccion.trim(),
    items: datosPedido.productos.map(p => ({ productoId: String(p.id), cantidad: Number(p.cantidad) })),
    cupon: String(datosPedido.cupon ?? '').trim().toUpperCase() || null
  }
  return solicitarApi('/boletas', { autenticada: true, method: 'POST', body: cuerpo })
}
