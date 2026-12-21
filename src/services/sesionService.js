import { peticionApi } from './apiTransporte'

// Solo los datos de presentación viven en memoria. El servidor es la autoridad.
let sesion=null
let revision=0
let consulta=null
let cierre=null
const VENTANA_RENOVACION_MS=5*60*1000
export function eliminarTokenHeredado(){
  try {sessionStorage.removeItem('almaAnimal_sesion')} catch { /* storage bloqueado */ }
}
function publicar(nueva){
  if(JSON.stringify(sesion)===JSON.stringify(nueva))return sesion
  sesion=nueva;revision++
  window.dispatchEvent(new Event('sesionActualizada'))
  return sesion
}
export function guardarSesion(usuario,expiraEn){
  if(!usuario?.id||!Number.isFinite(expiraEn)||expiraEn<=Date.now())throw new Error('No se recibió una sesión válida.')
  eliminarTokenHeredado()
  const {id,correo,nombre,apellidos,tipoUsuario,telefono='',region='',comuna='',direccion=''}=usuario
  return publicar(Object.freeze({id,correo,nombre,apellidos,tipoUsuario,telefono,region,comuna,direccion,expiraEn}))
}
export function obtenerSesion(){return sesion&&sesion.expiraEn>Date.now()?sesion:null}
export function suscribirSesion(fn){window.addEventListener('sesionActualizada',fn);return ()=>window.removeEventListener('sesionActualizada',fn)}
export function limpiarSesionLocal(){eliminarTokenHeredado();revision++;return publicar(null)}
export async function sincronizarSesion(){
  if(cierre)return null
  if(consulta)return consulta
  const version=revision
  const p=(async()=>{
    try{
      let datos=await peticionApi('/auth/sesion')
      if(revision!==version||cierre)return obtenerSesion()
      if(!datos?.usuario||!Number.isFinite(datos.expiraEn))throw new Error('Sesión inválida.')
      // Renovar solo si la sesión está próxima a vencer y el servidor confirma que sigue vigente.
      if(datos.expiraEn-Date.now()<=VENTANA_RENOVACION_MS){
        datos=await peticionApi('/auth/renovar',{method:'POST'})
        if(revision!==version||cierre)return obtenerSesion()
      }
      return guardarSesion(datos.usuario,datos.expiraEn)
    }catch(e){
      if(revision===version&&(e.status===401||!obtenerSesion()))limpiarSesionLocal()
      return obtenerSesion()
    }
  })()
  consulta=p
  try{return await p}finally{if(consulta===p)consulta=null}
}
export async function cerrarSesion(){
  if(cierre)return cierre
  revision++
  const previa=consulta
  const p=(async()=>{
    // Esperar una renovación en curso antes de borrar y revocar su cookie.
    if(previa)await previa.catch(()=>{})
    await peticionApi('/auth/salir',{method:'POST'})
    limpiarSesionLocal()
  })()
  cierre=p
  try{await p}finally{if(cierre===p)cierre=null}
}
