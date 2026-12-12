import { regionesComunas } from '../data/regiones'
export const codigosRegiones = ['arica-parinacota','tarapaca','antofagasta','atacama','coquimbo','valparaiso','metropolitana','ohiggins','maule','nuble','biobio','araucania','los-rios','los-lagos','aysen','magallanes']
const normalizar = v => String(v ?? '').normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
export const despachoInicial = { telefono:'', fechaNacimiento:'', region:'', comuna:'', direccion:'' }
export function datosDespachoGuardados(sesion) {
  const indice = regionesComunas.findIndex((r,i) => normalizar(r.region) === normalizar(sesion?.region) || codigosRegiones[i] === normalizar(sesion?.region))
  const comuna = indice < 0 ? '' : (regionesComunas[indice].comunas.find(c => normalizar(c) === normalizar(sesion?.comuna)) ?? '')
  return { region: codigosRegiones[indice] ?? '', comuna, direccion: sesion?.direccion ?? '' }
}
export function despachoRegistroValido(d) {
  return !!d.direccion?.trim() && !!regionesComunas.find(r=>r.region===d.region)?.comunas.includes(d.comuna)
}
export const correoAcademicoValido = v => /^[^\s@]+@(gmail\.com|duoc\.cl|profesor\.duoc\.cl)$/i.test(String(v??'').trim())
