import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import useCarritoVerificado from '../hooks/useCarritoVerificado'
import { actualizarCantidad, eliminarDelCarrito, calcularSubtotal, formatearCLP } from '../services/carritoService'
import { productoIdCarrito } from '../utils/variantesCarrito'
import '../styles/alma.css'
function Imagen({item}) {
  return item.imagen && !/\/assetsimg\//i.test(item.imagen) ? <img src={item.imagen} alt="" onError={e=>{e.currentTarget.hidden=true}}/> : <span>Sin imagen</span>
}
export default function Carrito() {
  const {carrito,filas,cargando,error,recargar}=useCarritoVerificado()
  const listo=!cargando&&!error&&filas.length>0&&filas.every(p=>p.disponible)
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page">
    <nav className="aa-breadcrumb" aria-label="Ruta"><Link to="/">Inicio</Link><span>/</span><Link to="/productos">Tienda</Link><span>/</span><span>Carrito</span></nav>
    <span className="aa-eyebrow">Tu selección</span><h1>Mi carrito</h1>
    {carrito.length===0?<section className="aa-form-panel aa-empty-cart"><h2>Tu carrito está vacío</h2><p>Explora la tienda para encontrar productos para tus animales.</p><Link className="aa-btn aa-btn-primary" to="/productos">Explorar tienda</Link></section>:cargando?<p role="status">Comprobando disponibilidad…</p>:error?<section className="aa-form-panel"><p role="alert" className="aa-form-error">{error} Tu carrito se conserva.</p><button className="aa-btn aa-btn-outline" onClick={recargar}>Reintentar</button></section>:<div className="aa-cart-layout">
      <section className="aa-form-panel"><h2>Productos seleccionados</h2>{filas.map(p=><article className="aa-cart-row" key={p.id}>
        <div className="aa-cart-media"><Imagen item={p}/></div><div className="aa-cart-info"><Link to={`/productos/${encodeURIComponent(productoIdCarrito(p))}`}><strong>{p.nombre}</strong></Link><small>{formatearCLP(p.precio)} por unidad</small>{p.precioCambio&&<small>Precio actualizado según el catálogo.</small>}{!p.disponible&&<p className="aa-form-error" role="status">{p.stock?`Solo hay ${p.stock} unidades disponibles para tu carrito.`:'Producto no disponible actualmente.'}</p>}
        <div className="aa-cart-controls"><div className="aa-quantity"><button aria-label={`Reducir cantidad de ${p.nombre}`} disabled={p.cantidad<=1||p.stock===0} onClick={()=>actualizarCantidad(p.id,p.cantidad-1,p.stock)}>−</button><span aria-label="Cantidad">{p.cantidad}</span><button aria-label={`Aumentar cantidad de ${p.nombre}`} disabled={p.cantidad>=p.stock} onClick={()=>actualizarCantidad(p.id,p.cantidad+1,p.stock)}>+</button></div>{p.stock>0&&p.cantidad>p.stock&&<button className="aa-text-link" onClick={()=>actualizarCantidad(p.id,p.stock,p.stock)}>Ajustar a {p.stock}</button>}<button className="aa-remove" onClick={()=>eliminarDelCarrito(p.id)}>Quitar</button></div></div><strong className="aa-cart-line-total">{formatearCLP(Number(p.precio)*p.cantidad)}</strong></article>)}<Link className="aa-text-link" to="/productos">Seguir explorando</Link></section>
      <aside className="aa-form-panel aa-cart-summary"><h2>Resumen</h2><dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{formatearCLP(calcularSubtotal(filas))}</dd></div></dl><p>El despacho y los cupones se calculan al preparar el pedido.</p>{listo?<Link className="aa-btn aa-btn-primary" to="/checkout">Continuar al despacho</Link>:<p role="status">Ajusta o quita los productos no disponibles para continuar.</p>}<button type="button" className="aa-btn aa-btn-outline" onClick={recargar}>Actualizar disponibilidad</button><small>Los productos aún no están reservados.</small></aside>
    </div>}
  </main><Footer/></div>
}
