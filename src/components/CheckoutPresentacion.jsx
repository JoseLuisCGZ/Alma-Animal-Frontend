import { Link } from 'react-router-dom'
import { formatearCLP } from '../services/carritoService'
import '../styles/alma-checkout.css'

export const dineroCompra = v => formatearCLP(Number(v ?? 0))
export function PasosCompra({ paso }) {
  return <ol className="aa-checkout-steps" aria-label="Progreso de compra">
    {['Carrito','Despacho','Pago','Confirmación'].map((nombre,i)=><li key={nombre} className={i+1===paso?'actual':i+1<paso?'completo':''} aria-current={i+1===paso?'step':undefined}><span aria-hidden="true">{i+1<paso?'✓':i+1}</span><strong>{nombre}</strong></li>)}
  </ol>
}
export function CabeceraCompra({paso,titulo,texto}) {
  return <><div className="aa-checkout-heading"><Link to="/productos" className="aa-text-link">← Seguir explorando</Link><span className="aa-checkout-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/></svg> Pago externo protegido</span></div><PasosCompra paso={paso}/><h1 className="aa-checkout-title">{titulo}</h1>{texto&&<p className="aa-checkout-subtitle">{texto}</p>}</>
}
export function TotalesCompra({pedido,confirmado=false}) {
  return <dl className="aa-order-totals aa-checkout-totals"><div><dt>Subtotal</dt><dd>{dineroCompra(pedido.subtotal)}</dd></div><div><dt>Descuento{pedido.cupon?` (${pedido.cupon})`:''}</dt><dd className="aa-checkout-discount">−{dineroCompra(pedido.descuento)}</dd></div><div><dt>Despacho</dt><dd>{dineroCompra(pedido.costoEnvio)}</dd></div><div className="aa-checkout-total"><dt>{confirmado?'Total de la compra':'Total a pagar'}</dt><dd>{dineroCompra(pedido.total)}</dd></div></dl>
}
export function AvisoPrueba(){return <p className="aa-checkout-test">Modo de prueba · No se realizan cobros reales ni se emiten boletas tributarias.</p>}
