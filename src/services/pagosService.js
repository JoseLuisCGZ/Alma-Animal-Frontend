import { solicitarApi } from './apiService'

function idValido(id) {
  const valor = String(id ?? '')
  if (!/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
    throw new Error('Identificador de pedido inválido.')
  }
  return valor
}

async function operar(id, accion) {
  const pedidoId = idValido(id)
  const pago = await solicitarApi(`/pagos/pedidos/${pedidoId}/${accion}`, {
    autenticada: true, method: 'POST'
  })
  if (String(pago?.pedidoId) !== pedidoId) throw new Error('El servidor devolvió un pedido diferente.')
  return pago
}

export async function consultarEstadoPago(id) {
  const pedidoId = idValido(id)
  const pago = await solicitarApi(`/pagos/pedidos/${pedidoId}`, { autenticada: true })
  if (pago !== null && String(pago?.pedidoId) !== pedidoId) throw new Error('El servidor devolvió un pedido diferente.')
  return pago
}
export const iniciarPago = id => operar(id, 'iniciar')
export const sincronizarPago = id => operar(id, 'sincronizar')
export const cancelarPago = id => operar(id, 'cancelar')

// El backend es quien verifica el pago; aquí solo restringimos la navegación.
export function enlaceCheckout(pago) {
  if (pago?.estadoPago !== 'created' || pago.estadoPedido !== 'Pendiente de pago' ||
      !/^ORDTST[A-Z0-9]{10,80}$/.test(pago.ordenMp ?? '') || !pago.checkoutUrl) return null
  try {
    const url = new URL(pago.checkoutUrl)
    if (url.origin !== 'https://www.mercadopago.cl' || url.username || url.password ||
        !url.pathname.startsWith('/checkout/')) return null
    return url.href
  } catch { return null }
}
