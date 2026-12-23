import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatearCLP, obtenerCarrito } from '../services/carritoService'
import EtiquetaFamilia from './EtiquetaFamilia'
import { productoConVariantes } from '../utils/variantesCarrito'
import '../styles/alma.css'

export default function ProductoCard({ producto, onAgregar }) {
  const [agregado, setAgregado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [imagenFallida, setImagenFallida] = useState(false)
  useEffect(() => {
    if (!agregado) return
    const timer = setTimeout(() => setAgregado(false), 1000)
    return () => clearTimeout(timer)
  }, [agregado])
  const conVariantes=productoConVariantes(producto)
  const sinStock = Number(producto.stock) <= 0
  const imagen = typeof producto.imagen === 'string' && producto.imagen.trim() && !/\/assetsimg\//i.test(producto.imagen) && !imagenFallida
  const descuento = Number(producto.precioAnterior) > Number(producto.precio) && Number(producto.precio) >= 0
    ? Math.floor(100 * (1 - Number(producto.precio) / Number(producto.precioAnterior))) : 0
  const ruta = `/productos/${encodeURIComponent(producto.id)}`
  function agregar() {
    if (!onAgregar || sinStock || conVariantes) return
    const cantidad = Number(obtenerCarrito().find(p => p.id === producto.id)?.cantidad ?? 0)
    if (cantidad >= Math.min(20, Number(producto.stock))) {
      setAviso('Ya alcanzaste la cantidad disponible para el carrito.')
      return
    }
    setAviso('')
    onAgregar(producto)
    setAgregado(true)
  }
  return (
    <article className="aa-product-card">
      <Link className="aa-product-media" to={ruta} aria-label={`Ver ${producto.nombre}`}>
        {imagen ? <img src={producto.imagen} alt={producto.nombre} loading="lazy" onError={() => setImagenFallida(true)} /> : <span className="aa-image-placeholder">Imagen próximamente</span>}
        {sinStock ? <span className="aa-stock-label">Agotado</span> : descuento > 0 && <span className="aa-commerce-discount">−{descuento}%</span>}
      </Link>
      <div className="aa-product-body">
        <EtiquetaFamilia categoria={producto.categoria} contenidoMl={producto.contenidoMl} tipoProducto={producto.tipoProducto} colorCategoria={producto.colorCategoria}/>
        <h3><Link to={ruta}>{producto.nombre}</Link></h3>
        <p>{producto.descripcion}</p>
        <div className="aa-price">
          <strong>{formatearCLP(producto.precio)}</strong>
          {producto.precioAnterior > producto.precio && <del>{formatearCLP(producto.precioAnterior)}</del>}
        </div>
        <div className="aa-product-actions">
          <Link className={conVariantes?"aa-btn aa-btn-primary":"aa-btn aa-btn-outline"} to={ruta}>{conVariantes&&!sinStock?'Elegir opciones':'Ver detalle'}</Link>
          {!conVariantes && onAgregar && <button className="aa-btn aa-btn-primary" type="button" disabled={sinStock || agregado} onClick={agregar}>{sinStock ? 'Sin stock' : agregado ? 'Añadido al carrito' : 'Añadir al carrito'}</button>}
        </div>
        {aviso && <p role="status">{aviso}</p>}
      </div>
    </article>
  )
}
