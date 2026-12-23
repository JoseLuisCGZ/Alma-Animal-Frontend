import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DestacadosInicioCarrusel from './DestacadosInicioCarrusel'
import { obtenerProductos } from '../services/productosService'

export function seleccionarDestacados(productos) {
  const ordenados = productos.filter(p => p.activo === true && Number(p.stock) > 0)
    .sort((a,b) => Number(b.destacado === true) - Number(a.destacado === true) || String(a.nombre ?? '').localeCompare(String(b.nombre ?? ''), 'es-CL') || String(a.id ?? '').localeCompare(String(b.id ?? '')))
  const categorias = new Set()
  return ordenados.filter(p => {
    const clave = String(p.categoria ?? '').trim().normalize('NFC').toLocaleLowerCase('es-CL')
    if (categorias.has(clave)) return false
    categorias.add(clave)
    return true
  })
}

export default function DestacadosInicio() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('cargando')
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    let vigente = true
    obtenerProductos().then(lista => {
      if (vigente) { setProductos(seleccionarDestacados(lista)); setEstado('listo') }
    }).catch(() => { if (vigente) setEstado('error') })
    return () => { vigente = false }
  }, [intento])
  return <section className="aa-wrap aa-section aa-destacados" aria-labelledby="destacados-titulo">
    <div className="aa-section-head"><div><span className="aa-eyebrow">Nuestra tienda</span><h2 id="destacados-titulo">Productos destacados</h2></div><Link className="aa-btn aa-btn-outline" to="/productos">Ver todos los productos</Link></div>
    <p>Conoce una selección de productos disponibles. Revisa su ficha e información antes de elegir.</p>
    {estado === 'cargando' && <p role="status">Cargando productos…</p>}
    {estado === 'error' && <div className="aa-message" role="alert"><p>No pudimos cargar los productos en este momento.</p><button type="button" className="aa-btn aa-btn-outline" onClick={() => {setEstado('cargando'); setIntento(n=>n+1)}}>Reintentar</button></div>}
    {estado === 'listo' && (productos.length ? <DestacadosInicioCarrusel productos={productos}/> : <p className="aa-message">No hay productos disponibles en este momento. Puedes consultar el catálogo.</p>)}
  </section>
}
