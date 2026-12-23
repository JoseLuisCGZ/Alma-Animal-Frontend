import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { obtenerProductoPorId } from '../services/productosService'
import { obtenerGaleria, urlImagen } from '../services/imagenesProductoService'
import { agregarAlCarrito, obtenerCarrito, formatearCLP } from '../services/carritoService'
import EtiquetaFamilia from '../components/EtiquetaFamilia'
import SelectorVariantesCompra from '../components/SelectorVariantesCompra'
import { tieneVariantes } from '../utils/variantesBorrador'
import { seleccionVariante, claveVariante } from '../utils/variantesCarrito'
import { InformacionImportante } from '../components/GuiaFormulas'
import '../styles/alma.css'

function Ficha({ producto }) {
  const [imagenFallida, setImagenFallida] = useState(false)
  const [galeria, setGaleria] = useState([])
  const [seleccion, setSeleccion] = useState(0)
  useEffect(() => {
    let vivo = true
    obtenerGaleria(producto.id).then(fotos => {if(vivo && Array.isArray(fotos))setGaleria(fotos)}).catch(()=>{})
    return () => {vivo=false}
  }, [producto.id])
  const fotos = galeria.length ? galeria : producto.imagen ? [{id:'principal',ruta:producto.imagen}] : []
  const rutaFoto = urlImagen(fotos[seleccion]?.ruta)
  const [mensaje, setMensaje] = useState('')
  const imagen = typeof rutaFoto === 'string' && rutaFoto.trim() && !/\/assetsimg\//i.test(rutaFoto) && !imagenFallida
  const conVariantes=tieneVariantes(producto.variantesBorrador)
  const [opcion,setOpcion]=useState(null)
  const variante=seleccionVariante(producto,opcion)
  const stock=conVariantes?(variante?.stock??0):producto.stock
  const disponible = Number(stock) > 0 && producto.activo !== false
  function agregar() {
    const clave=variante?claveVariante(String(producto.id),variante.color,variante.talla):producto.id
    const cantidad = Number(obtenerCarrito().find(p => p.id === clave)?.cantidad ?? 0)
    if (!disponible || cantidad >= Math.min(20, stock)) {
      setMensaje('Selecciona una combinación disponible o revisa la cantidad en el carrito.')
      return
    }
    const resultado=agregarAlCarrito(producto,conVariantes?opcion:null)
    setMensaje((resultado.find(p=>p.id===clave)?.cantidad??0)>cantidad?'Producto añadido al carrito.':'No se pudo añadir el producto.')
  }
  const floral = producto.tipoProducto !== 'ACCESORIO'
  const camposBase = floral ? [['Propósito',producto.proposito],['Ingredientes',producto.ingredientes],['Modo de uso',producto.modoUso],['Advertencias',producto.advertencia]]
    : [['Material',producto.material],['Tamaño',producto.tamanio],['Color',producto.color],['Precauciones y cuidados',producto.advertencia]].filter(([,valor])=>valor?.trim())
  const adicionales=(Array.isArray(producto.caracteristicas)?producto.caracteristicas:[]).filter(v=>v.valor?.trim()).map(v=>[v.nombre,`${v.valor}${v.unidad?' '+v.unidad:''}`])
  const campos=[...camposBase,...adicionales]
  return <>
    <nav className="aa-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><Link to="/productos">Tienda</Link><span aria-hidden="true">/</span><span aria-current="page">{producto.nombre}</span></nav>
    <div className="aa-detail-grid">
      <div className="aa-product-gallery"><div className="aa-detail-media">{imagen ? <img key={rutaFoto} src={rutaFoto} alt={`${producto.nombre} · Foto ${seleccion+1}`} onError={() => setImagenFallida(true)}/> : <span className="aa-image-placeholder">Fotografía del producto próximamente</span>}</div>{fotos.length>1&&<div className="aa-gallery-thumbs" aria-label="Galería de fotografías">{fotos.map((foto,i)=><button key={foto.id} type="button" aria-label={`Ver fotografía ${i+1}`} aria-pressed={seleccion===i} onClick={()=>{setSeleccion(i);setImagenFallida(false)}}><img src={urlImagen(foto.ruta)} alt="" loading="lazy"/></button>)}</div>}</div>
      <div className="aa-detail-copy"><EtiquetaFamilia categoria={producto.categoria} contenidoMl={producto.contenidoMl} tipoProducto={producto.tipoProducto} colorCategoria={producto.colorCategoria}/><h1>{producto.nombre}</h1><p className="aa-detail-description">{producto.descripcion}</p>
        <div className="aa-price aa-detail-price"><strong>{formatearCLP(producto.precio)}</strong>{producto.precioAnterior > producto.precio && <del>{formatearCLP(producto.precioAnterior)}</del>}</div>
        {conVariantes?<SelectorVariantesCompra config={producto.variantesBorrador} onSeleccion={v=>{setOpcion(v);setMensaje('')}}/>:<p className="aa-availability">{disponible ? 'Disponible' : 'Agotado'}</p>}
        <div className="aa-detail-actions"><button type="button" className="aa-btn aa-btn-primary" disabled={!disponible} onClick={agregar}>{disponible?'Añadir al carrito':conVariantes&&!variante?'Selecciona una variante':'Sin stock'}</button><Link to="/carrito" className="aa-btn aa-btn-outline">Ver carrito</Link></div>
        <p className="aa-detail-feedback" role="status">{mensaje}</p><p className="aa-hero-note">Tienda en desarrollo. Los pagos reales aún no están habilitados.</p>
      </div>
    </div>
    {(floral||campos.length>0)&&<section className="aa-detail-info" aria-label="Información del producto"><h2>{floral?'Conoce el preparado':'Características del accesorio'}</h2><div className="aa-detail-fields">{campos.map(([titulo,valor],i) => <article key={`${titulo}-${i}`} className="aa-detail-field"><h3>{titulo}</h3><p>{valor?.trim() || 'Información pendiente de publicación.'}</p></article>)}</div>{floral&&<InformacionImportante/>}</section>}
    <Link className="aa-text-link" to="/productos">← Volver a la tienda</Link>
  </>
}

export default function DetalleProducto() {
  const { id } = useParams()
  const [resultado, setResultado] = useState({ id: null, producto: null, error: '' })
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    let vigente = true
    window.scrollTo(0,0)
    obtenerProductoPorId(id).then(producto => { if (vigente) setResultado({id,producto,error:''}) }).catch(e => { if (vigente) setResultado({id,producto:null,error:e.message || 'No se pudo obtener el producto.'}) })
    return () => { vigente = false }
  }, [id,intento])
  return <div className="aa-home aa-detalle"><Navbar/><main className="aa-wrap aa-section">
    {resultado.id !== id ? <p role="status">Cargando producto…</p> : resultado.error ? <div className="aa-message" role="alert"><h1>Producto no disponible</h1><p>{resultado.error}</p><div className="aa-detail-actions"><button type="button" className="aa-btn aa-btn-outline" onClick={() => {setResultado({id:null,producto:null,error:''});setIntento(n=>n+1)}}>Reintentar</button><Link to="/productos" className="aa-btn aa-btn-primary">Volver a la tienda</Link></div></div> : <Ficha key={id} producto={resultado.producto}/>}
  </main><Footer/></div>
}
