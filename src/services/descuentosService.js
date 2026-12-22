import { solicitarApi } from './apiService'

function enteroOpcional(valor, minimo, maximo, nombre) {
  if (valor == null || String(valor).trim() === '') return null
  const n = Number(valor)
  if (!Number.isSafeInteger(n) || n < minimo || n > maximo) throw new Error(`${nombre} inválido.`)
  return n
}
function cuerpo(datos) {
  const limiteTotal = enteroOpcional(datos.limiteTotal, 1, 1000000, 'Límite total')
  const limiteCliente = enteroOpcional(datos.limiteCliente, 1, 1000000, 'Límite por cliente')
  const compraMinima = enteroOpcional(datos.compraMinima, 0, 9999999999, 'Compra mínima')
  if (limiteTotal !== null && limiteCliente !== null && limiteCliente > limiteTotal) throw new Error('El límite por cliente no puede superar el total.')
  return { codigo: String(datos.codigo ?? '').trim().toUpperCase(), porcentaje: Number(datos.porcentaje),
    activo: datos.activo === true, fechaInicio: datos.fechaInicio || null, fechaFin: datos.fechaFin || null,
    limiteTotal, limiteCliente, compraMinima }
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
