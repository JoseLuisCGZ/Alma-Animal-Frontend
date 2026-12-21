export const API_BASE = (import.meta.env.VITE_SPRING_API_URL || 'http://localhost:8080').replace(/\/+$/, '')
let csrfPendiente = null
async function enviar(ruta, opciones) {
  try {
    return await fetch(`${API_BASE}/api/v1${ruta}`, {...opciones, credentials:opciones.credentials||'include', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(20000)})
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba la conexión e inténtalo nuevamente.')
  }
}
async function csrf() {
  if (!csrfPendiente) {
    csrfPendiente = (async () => {
      const r=await enviar('/auth/csrf',{method:'GET',headers:{Accept:'application/json'}})
      const d=await r.json().catch(()=>null)
      if (!r.ok || typeof d?.token !== 'string' || !d.token) throw new Error('No se pudo preparar la protección de la solicitud. Inténtalo nuevamente.')
      return d.token
    })()
  }
  const p=csrfPendiente
  try {return await p} finally {if(csrfPendiente===p) csrfPendiente=null}
}
export async function peticionApi(ruta, {method='GET',body,sinSesion=false}={}) {
  const metodo=method.toUpperCase()
  const headers={Accept:'application/json'}
  const multipart=typeof FormData!=='undefined' && body instanceof FormData
  if(body!==undefined&&!multipart) headers['Content-Type']='application/json'
  if(!['GET','HEAD','OPTIONS'].includes(metodo)) headers['X-XSRF-TOKEN']=await csrf()
  const r=await enviar(ruta,{method:metodo,headers,credentials:sinSesion&&['GET','HEAD'].includes(metodo)?'omit':'include',...(body!==undefined?{body:multipart?body:JSON.stringify(body)}:{})})
  const datos=r.status===204?null:await r.json().catch(()=>null)
  if(!r.ok) {
    const mensaje=r.status===401?'Debes iniciar sesión nuevamente.':r.status===403?'No tienes permisos para realizar esta operación o la solicitud de seguridad venció.':`Error del servidor (${r.status}).`
    const e=new Error(datos?.error||mensaje);e.status=r.status;throw e
  }
  if(r.status!==204&&datos===null) throw new Error('El servidor no devolvió datos válidos.')
  return datos
}
