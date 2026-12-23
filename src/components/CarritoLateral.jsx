import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import useCarritoVerificado from '../hooks/useCarritoVerificado'
import { actualizarCantidad, eliminarDelCarrito, calcularSubtotal, formatearCLP } from '../services/carritoService'
import { productoIdCarrito } from '../utils/variantesCarrito'
import '../styles/alma-carrito-lateral.css'

export default function CarritoLateral({ cerrar }) {
  const dialogo = useRef(null)
  const botonCerrar = useRef(null)
  const navegando = useRef(false)
  const {carrito, filas, cargando, error, recargar} = useCarritoVerificado()
  const listo = !cargando && !error && filas.length > 0 && filas.every(p => p.disponible)
  const cantidad = carrito.reduce((s,p)=>s+p.cantidad,0)
  // El foco automático de dialog puede desplazar el documento al abrir o cerrar.
  useLayoutEffect(() => {
    const d = dialogo.current
    const origen = document.activeElement
    const posicion = {left:window.scrollX, top:window.scrollY, behavior:'instant'}
    const urlInicial = window.location.href
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!d.open) d.showModal()
    botonCerrar.current?.focus({preventScroll:true})
    window.scrollTo(posicion)
    return () => {
      if (d.open) d.close()
      document.body.style.overflow = anterior
      // No restaurar el desplazamiento anterior si se eligió navegar a otra página.
      if (navegando.current || window.location.href !== urlInicial) return
      if (origen?.isConnected && origen.getClientRects().length && getComputedStyle(origen).visibility !== 'hidden') {
        origen.focus({preventScroll:true})
      }
      window.scrollTo(posicion)
    }
  }, [])
  function cerrarParaNavegar(e) {
    navegando.current = e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
    cerrar()
  }
  return createPortal(<dialog ref={dialogo} className="aa-cart-drawer" aria-labelledby="aa-cart-drawer-title" onCancel={e=>{e.preventDefault();cerrar()}} onClick={e=>{if(e.target===e.currentTarget)cerrar()}}>
    <div className="aa-cart-drawer-inner">
      <header className="aa-cart-drawer-head">
        <div><h2 id="aa-cart-drawer-title">Mi carrito</h2><p aria-live="polite">{cantidad} {cantidad===1?'producto seleccionado':'productos seleccionados'}</p></div>
        <button ref={botonCerrar} type="button" className="aa-drawer-close" aria-label="Cerrar carrito" onClick={cerrar}>×</button>
      </header>
      <div className="aa-cart-drawer-items" aria-busy={cargando&&carrito.length>0}>
        {!carrito.length ? <div className="aa-drawer-empty"><p>Tu carrito está vacío.</p><Link className="aa-btn aa-btn-primary" to="/productos" onClick={cerrarParaNavegar}>Explorar tienda</Link></div> : <>
          {cargando&&<p role="status">Comprobando disponibilidad…</p>}
          {error&&<p className="aa-form-error" role="alert">{error} Tu carrito se conserva.</p>}
          {(cargando||error?carrito:filas).map(p=><article className="aa-drawer-item" key={p.id}>
            <Link className="aa-drawer-image" to={`/productos/${encodeURIComponent(productoIdCarrito(p))}`} onClick={cerrarParaNavegar} aria-label={`Ver ${p.nombre}`}>
              {p.imagen&&!/\/assetsimg\//i.test(p.imagen)?<img src={p.imagen} alt="" onError={e=>{e.currentTarget.hidden=true}}/>:<span>Sin imagen</span>}
            </Link>
            <div className="aa-drawer-info">
              <Link to={`/productos/${encodeURIComponent(productoIdCarrito(p))}`} onClick={cerrarParaNavegar}><strong>{p.nombre}</strong></Link>
              <small>{formatearCLP(p.precio)} por unidad</small>
              {p.precioCambio&&<small role="status">Precio actualizado según el catálogo.</small>}
              {!cargando&&!error&&!p.disponible&&<p className="aa-form-error" role="status">{p.stock?`Solo hay ${p.stock} unidades disponibles.`:'Producto no disponible.'}</p>}
              <div className="aa-drawer-controls">
                <div className="aa-quantity"><button type="button" aria-label={`Reducir cantidad de ${p.nombre}`} disabled={cargando||!!error||p.cantidad<=1||p.stock===0} onClick={()=>actualizarCantidad(p.id,p.cantidad-1,p.stock)}>−</button><span aria-label="Cantidad">{p.cantidad}</span><button type="button" aria-label={`Aumentar cantidad de ${p.nombre}`} disabled={cargando||!!error||p.cantidad>=p.stock} onClick={()=>actualizarCantidad(p.id,p.cantidad+1,p.stock)}>+</button></div>
                <button type="button" className="aa-remove" aria-label={`Quitar ${p.nombre}`} onClick={()=>eliminarDelCarrito(p.id)}>Quitar</button>
              </div>
              {!cargando&&!error&&p.stock>0&&p.cantidad>p.stock&&<button type="button" className="aa-text-link" onClick={()=>actualizarCantidad(p.id,p.stock,p.stock)}>Ajustar a {p.stock}</button>}
              {!cargando&&!error&&<strong className="aa-drawer-line-total">{formatearCLP(Number(p.precio)*p.cantidad)}</strong>}
            </div>
          </article>)}
        </>}
      </div>
      <footer className="aa-cart-drawer-footer">
        {carrito.length>0&&<>
          <div className="aa-drawer-subtotal"><strong>Subtotal</strong><strong aria-live="polite">{cargando||error?'Por verificar':formatearCLP(calcularSubtotal(filas))}</strong></div>
          <small>Despacho y cupones se calculan al continuar. Los productos todavía no están reservados.</small>
          {listo?<Link className="aa-btn aa-btn-primary" to="/checkout" onClick={cerrarParaNavegar}>Continuar al despacho</Link>:<button type="button" className="aa-btn aa-btn-primary" disabled>Continuar al despacho</button>}
          {!listo&&!cargando&&!error&&<p role="status">Ajusta o quita los productos no disponibles para continuar.</p>}
          <button type="button" className="aa-btn aa-btn-outline" disabled={cargando} onClick={recargar}>Actualizar disponibilidad</button>
        </>}
        <button type="button" className="aa-btn aa-btn-outline" onClick={cerrar}>Seguir comprando</button>
        <Link className="aa-text-link" to="/carrito" onClick={cerrarParaNavegar}>Ver carrito completo</Link>
      </footer>
    </div>
  </dialog>, document.body)
}
