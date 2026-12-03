import { useEffect, useState } from 'react'
import { obtenerCarrito, verificarCarrito } from '../services/carritoService'
import { obtenerProductos } from '../services/productosService'
export default function useCarritoVerificado() {
  const [carrito,setCarrito] = useState(obtenerCarrito)
  const [catalogo,setCatalogo] = useState(null)
  const [error,setError] = useState('')
  const [intento,setIntento] = useState(0)
  useEffect(()=>{
    const actualizar=()=>setCarrito(obtenerCarrito())
    window.addEventListener('carritoActualizado',actualizar)
    window.addEventListener('storage',actualizar)
    return ()=>{window.removeEventListener('carritoActualizado',actualizar);window.removeEventListener('storage',actualizar)}
  },[])
  useEffect(()=>{
    let vigente=true
    obtenerProductos().then(p=>{if(vigente)setCatalogo(p)}).catch(e=>{if(vigente)setError(e.message||'No se pudo consultar el catálogo.')})
    return ()=>{vigente=false}
  },[intento])
  const recargar=()=>{setCatalogo(null);setError('');setIntento(n=>n+1)}
  return {carrito, filas:catalogo===null?[]:verificarCarrito(carrito,catalogo), cargando:catalogo===null&&!error,error,recargar}
}
