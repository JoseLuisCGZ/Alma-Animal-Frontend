import { Link, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
export default function CompraFallida(){
  const [params] = useSearchParams()
  const id = params.get('pedido')
  const valido = /^[1-9]\d*$/.test(id ?? '') && Number.isSafeInteger(Number(id))
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page"><section className="aa-form-panel aa-order-receipt">
    <span className="aa-eyebrow">Ayuda con tu compra</span><h1>No se completó el proceso de pago</h1>
    <p>Antes de intentar otra compra, comprueba el estado de tu pedido. Una interrupción del navegador no significa necesariamente que el pago fue rechazado.</p>
    <div className="aa-detail-actions">{valido && <Link className="aa-btn aa-btn-primary" to={`/pago/${id}`}>Consultar pedido</Link>}<Link className="aa-btn aa-btn-outline" to="/mi-cuenta">Mis pedidos</Link><Link className="aa-btn aa-btn-outline" to="/productos">Volver a la tienda</Link></div>
  </section></main><Footer/></div>
}
