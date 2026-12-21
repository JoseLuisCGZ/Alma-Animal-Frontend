import { obtenerSesion, limpiarSesionLocal } from './sesionService'
import { peticionApi, API_BASE } from './apiTransporte'
export { API_BASE }
export async function solicitarApi(ruta,{autenticada=false,method='GET',body}={}) {
  const anterior=obtenerSesion()
  if(autenticada&&!anterior) throw new Error('Debes iniciar sesión para realizar esta operación.')
  try {return await peticionApi(ruta,{method,body,sinSesion:!autenticada})}
  catch(e) {if(autenticada&&e.status===401&&obtenerSesion()===anterior) limpiarSesionLocal();throw e}
}
