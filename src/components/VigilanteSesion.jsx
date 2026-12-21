import { useEffect } from 'react'
import { sincronizarSesion } from '../services/sesionService'
export default function VigilanteSesion(){
  useEffect(()=>{
    function revisar(){if(document.visibilityState==='visible')sincronizarSesion().catch(()=>{})}
    const intervalo=window.setInterval(revisar,60_000)
    window.addEventListener('focus',revisar);document.addEventListener('visibilitychange',revisar)
    return ()=>{window.clearInterval(intervalo);window.removeEventListener('focus',revisar);document.removeEventListener('visibilitychange',revisar)}
  },[])
  return null
}
