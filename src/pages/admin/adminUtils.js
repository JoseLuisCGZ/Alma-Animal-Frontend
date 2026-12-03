import { useCallback, useEffect, useRef, useState } from 'react'
export function useDatos(cargar) {
  const [datos,setDatos]=useState(null), [error,setError]=useState(''), [cargando,setCargando]=useState(true)
  const seq=useRef(0)
  const recargar=useCallback(async()=>{const id=++seq.current;setCargando(true);setError('');try{const d=await cargar();if(id===seq.current)setDatos(d)}catch(e){if(id===seq.current){setDatos(null);setError(e.message)}}finally{if(id===seq.current)setCargando(false)}},[cargar])
  useEffect(()=>{recargar();return()=>{seq.current++}},[recargar])
  return {datos,error,cargando,recargar,setDatos}
}
export const dinero = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'}).format(Number(v ?? 0))
export const fecha = v => v ? String(v).replace('T',' ').slice(0,16) : '—'
export const esAdmin = s => s?.tipoUsuario === 'Administrador'
