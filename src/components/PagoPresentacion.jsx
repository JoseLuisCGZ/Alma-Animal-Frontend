import { Link } from 'react-router-dom'
import { dineroCompra, TotalesCompra } from './CheckoutPresentacion'
import '../styles/alma-pago-unificado.css'

export function MetodoMercadoPago({ mostrarRetorno = true }) {
  return <>
    <h2>Método de pago</h2>
    <div className="aa-checkout-provider">
      <div className="aa-checkout-provider-head"><span className="aa-checkout-radio" aria-hidden="true"/><strong>Mercado Pago</strong></div>
      <p>Paga con los medios disponibles en Mercado Pago.</p>
      <div className="aa-checkout-provider-icons" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M15 11h6v5h-6z"/></svg>
      </div>
    </div>
    <p className="aa-checkout-subtitle">Los datos de tu tarjeta se ingresan directamente en Mercado Pago.</p>
    {mostrarRetorno&&<p className="aa-checkout-wait"><strong>Después de pagar:</strong> presiona «Volver a la tienda» en Mercado Pago para consultar la confirmación de tu compra.</p>}
  </>
}

export function ResultadoCompra({ pedido, confirmado, cancelado }) {
  if (!confirmado && !cancelado) return null
  return <div className={`aa-checkout-result ${confirmado?'ok':'cancelado'}`} role="status">
    <span aria-hidden="true">{confirmado?'✓':'×'}</span>
    <h2>{confirmado?'Compra confirmada':'Pedido cancelado'}</h2>
    <p>{confirmado?'Tu pedido quedó registrado correctamente. Puedes consultar su estado desde tus pedidos.':'Puedes regresar a la tienda para realizar una nueva compra.'}</p>
    <p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')} · {pedido.estado}</p>
  </div>
}

export function ResumenPago({ pedido, confirmado = false, children }) {
  return <aside className="aa-form-panel aa-checkout-summary">
    <h2>Resumen de compra</h2>
    <ul className="aa-order-items">{(pedido.detalles??[]).map((d,i)=><li key={d.id??i}>
      <span>{d.productoNombre}{(d.varianteColor||d.varianteTalla)&&` (${[d.varianteColor,d.varianteTalla].filter(Boolean).join(' · ')})`} × {d.cantidad}</span>
      <strong>{dineroCompra(d.subtotal)}</strong>
    </li>)}</ul>
    <TotalesCompra pedido={pedido} confirmado={confirmado}/>
    {children}
  </aside>
}

export function AccionesCompraFinal({ invitado = false, cancelado = false }) {
  return <>
    <Link to="/productos" className="aa-btn aa-btn-primary aa-checkout-pay">Volver a la tienda →</Link>
    {!cancelado&&<Link to={invitado?'/pedidos-invitado':'/mi-cuenta'} className="aa-btn aa-btn-outline aa-checkout-pay">{invitado?'Ver mis pedidos de invitado':'Ver mi pedido'}</Link>}
    <Link to="/" className="aa-text-link aa-checkout-account">Ir a la página de inicio</Link>
  </>
}
