import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductoCard from './ProductoCard'
import { obtenerProductos } from '../services/productosService'
import { agregarAlCarrito } from '../services/carritoService'

export function seleccionarDestacados(productos) {
  return productos.filter(p => p.activo === true && p.stock > 0)
    .sort((a,b) => Number(b.destacado) - Number(a.destacado) || a.nombre.localeCompare(b.nombre, 'es-CL'))
    .slice(0, 3)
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
    <div className="aa-section-head"><div><span className="aa-eyebrow">Nuestra tienda</span><h2 id="destacados-titulo">Descubre nuestros preparados</h2></div><Link className="aa-btn aa-btn-outline" to="/productos">Ver todo el catálogo</Link></div>
    <p>Conoce una selección de productos disponibles. Revisa su ficha e información antes de elegir.</p>
    {estado === 'cargando' && <p role="status">Cargando productos…</p>}
    {estado === 'error' && <div className="aa-message" role="alert"><p>No pudimos cargar los productos en este momento.</p><button type="button" className="aa-btn aa-btn-outline" onClick={() => {setEstado('cargando'); setIntento(n=>n+1)}}>Reintentar</button></div>}
    {estado === 'listo' && (productos.length ? <div className="row g-3 g-lg-4 aa-destacados-grid">{productos.map(p => <div key={p.id} className="col-12 col-sm-6 col-lg-4"><ProductoCard producto={p} onAgregar={agregarAlCarrito}/></div>)}</div> : <p className="aa-message">No hay productos disponibles en este momento. Puedes consultar el catálogo.</p>)}
  </section>
}
