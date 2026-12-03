import { solicitarApi } from './apiService'

export function obtenerTarifasActivas() {
  return solicitarApi('/envios/tarifas')
}
export function cotizarEnvio(regionCodigo) {
  return solicitarApi(`/envios/tarifas/${encodeURIComponent(regionCodigo)}`)
}
export function obtenerTarifasAdministrativas() {
  return solicitarApi('/envios/admin/tarifas', { autenticada: true })
}
export function actualizarTarifa(regionCodigo, datos) {
  const costo = datos.costo == null || datos.costo === '' ? null : Number(datos.costo)
  if (costo !== null && (!Number.isSafeInteger(costo) || costo < 0)) throw new Error('Ingresa un costo válido en pesos enteros.')
  if (datos.activo === true && costo === null) throw new Error('Indica un costo antes de activar la tarifa.')
  return solicitarApi(`/envios/admin/tarifas/${encodeURIComponent(regionCodigo)}`, {
    autenticada: true, method: 'PUT', body: { costo, activo: datos.activo === true }
  })
}
