import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductoCard from '../components/ProductoCard'
import { obtenerCategorias, obtenerProductos } from '../services/productosService'
import { agregarAlCarrito } from '../services/carritoService'
import { GuiaFormulas, InformacionImportante } from '../components/GuiaFormulas'
import '../styles/alma.css'

const normalizar = valor => String(valor ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const enOferta = p => p.precioAnterior != null && p.precioAnterior > p.precio

export default function Productos({ soloOfertas = false }) {
  const { nombre } = useParams()
  const [params, setParams] = useSearchParams()
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [estado, setEstado] = useState('cargando')
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false)
  const consulta = params.get('q') ?? ''
  const categoria = params.get('categoria') ?? nombre ?? ''
  const orden = params.get('orden') ?? 'destacados'
  const disponibles = params.get('stock') === '1'
  const ofertas = soloOfertas || params.get('ofertas') === '1'

  useEffect(() => {
    let vigente = true
    Promise.all([obtenerProductos(), obtenerCategorias()]).then(([p, c]) => {
      if (!vigente) return
      setProductos(p.filter(item => item.activo !== false))
      setCategorias(c)
      setEstado('listo')
    }).catch(e => {
      if (!vigente) return
      setError(e.message || 'No se pudo cargar la tienda.')
      setEstado('error')
    })
    return () => { vigente = false }
  }, [intento])

  const resultados = useMemo(() => {
    const texto = normalizar(consulta)
    const lista = productos.filter(p => {
      const coincide = !texto || normalizar(`${p.nombre} ${p.descripcion ?? ''} ${p.categoria ?? ''}`).includes(texto)
      return coincide && (!categoria || normalizar(p.categoria) === normalizar(categoria)) && (!disponibles || p.stock > 0) && (!ofertas || enOferta(p))
    })
    return lista.sort((a,b) => {
      if (orden === 'precio-asc') return a.precio - b.precio
      if (orden === 'precio-desc') return b.precio - a.precio
      if (orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es-CL')
      return Number(b.destacado) - Number(a.destacado) || a.nombre.localeCompare(b.nombre, 'es-CL')
    })
  }, [productos, consulta, categoria, disponibles, ofertas, orden])

  function cambiar(clave, valor) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set(clave, valor)
    else if (clave === 'categoria' && nombre) siguiente.set(clave, '')
    else siguiente.delete(clave)
    setParams(siguiente, { replace: true })
  }

  return <div className="aa-home aa-catalogo">
    <Navbar />
    <main>
      <header className="aa-shop-heading"><div className="aa-wrap">
        <nav className="aa-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span aria-current="page">{soloOfertas ? 'Ofertas' : 'Tienda'}</span></nav>
        <span className="aa-eyebrow">Alma Animal · Nuestra tienda</span>
        <h1>{soloOfertas ? 'Ofertas' : 'Encuentra productos para tus animales'}</h1>
        <p>Explora los productos y consulta su información antes de elegir.</p>
      </div></header>
      <section className="aa-wrap aa-family-catalog">
        <InformacionImportante/>
        {estado === 'listo' && <GuiaFormulas categorias={categorias} seleccion={categoria} alElegir={valor => cambiar('categoria',valor)}/>}
      </section>
      <section className="aa-wrap aa-section aa-catalog-layout" aria-label="Catálogo de productos">
        <button type="button" className="aa-mobile-filtros" aria-expanded={filtrosAbiertos} aria-controls="aa-filtros-catalogo" onClick={()=>setFiltrosAbiertos(v=>!v)}>{filtrosAbiertos?'Ocultar filtros':'Filtrar productos'}<span aria-hidden="true">{filtrosAbiertos?'−':'+'}</span></button>
        <aside id="aa-filtros-catalogo" className={`aa-filtros${filtrosAbiertos?' aa-filtros-abiertos':''}`} aria-label="Filtros de productos">
          <h2>Explorar tienda</h2>
          <label htmlFor="aa-buscar">Buscar productos</label>
          <input id="aa-buscar" type="search" className="aa-input" placeholder="Nombre o descripción" value={consulta} onChange={e => cambiar('q',e.target.value)} />
          <label htmlFor="aa-categoria">Categoría</label>
          <select id="aa-categoria" className="aa-input" value={categoria} onChange={e => cambiar('categoria',e.target.value)}>
            <option value="">Todas las categorías</option>
            {categoria && !categorias.some(c => c.nombre === categoria) && <option value={categoria}>{categoria}</option>}
            {categorias.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
          </select>
          <label className="aa-check"><input type="checkbox" checked={disponibles} onChange={e => cambiar('stock',e.target.checked ? '1' : '')}/> Solo disponibles</label>
          <label className="aa-check"><input type="checkbox" checked={ofertas} disabled={soloOfertas} onChange={e => cambiar('ofertas',e.target.checked ? '1' : '')}/> Solo ofertas</label>
          <Link to="/productos" className="aa-text-link">Limpiar filtros</Link>
        </aside>
        <div className="aa-catalog-results">
          <div className="aa-catalog-toolbar"><p role="status">{estado === 'listo' ? `${resultados.length} ${resultados.length === 1 ? 'producto' : 'productos'}` : 'Catálogo'}</p><label className="aa-sort">Ordenar por <select className="aa-input" value={orden} onChange={e => cambiar('orden',e.target.value)}><option value="destacados">Destacados</option><option value="precio-asc">Menor precio</option><option value="precio-desc">Mayor precio</option><option value="nombre">Nombre A–Z</option></select></label></div>
          {estado === 'cargando' && <p className="aa-message" role="status">Cargando catálogo…</p>}
          {estado === 'error' && <div className="aa-message" role="alert"><p>{error}</p><button type="button" className="aa-btn aa-btn-outline" onClick={() => {setEstado('cargando');setIntento(n => n+1)}}>Reintentar</button></div>}
          {estado === 'listo' && (resultados.length ? <div className="aa-product-grid aa-shop-grid">{resultados.map(p => <ProductoCard key={p.id} producto={p} onAgregar={agregarAlCarrito}/>)}</div> : <div className="aa-message"><h2>No encontramos productos</h2><p>Prueba otra búsqueda o quita los filtros.</p><Link className="aa-btn aa-btn-outline" to="/productos">Ver todos los productos</Link></div>)}
        </div>
      </section>
    </main>
    <Footer />
  </div>
}
