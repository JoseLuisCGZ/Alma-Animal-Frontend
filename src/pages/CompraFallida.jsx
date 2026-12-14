import { Link, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { CabeceraCompra, AvisoPrueba } from '../components/CheckoutPresentacion'
export default function CompraFallida(){
  const [params]=useSearchParams()
  const id=params.get('pedido')
  const valido=/^[1-9]\d*$/.test(id??'')&&Number.isSafeInteger(Number(id))
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page aa-checkout-commercial"><CabeceraCompra paso={3} titulo="¿Necesitas ayuda con tu pago?" texto="Consulta tu compra antes de volver a intentarlo."/><AvisoPrueba/><section className="aa-form-panel aa-checkout-recovery"><h2>Revisa el estado de tu compra</h2><p>Si cerraste la ventana de pago o se interrumpió la conexión, tu pedido podría seguir pendiente. Una interrupción no significa necesariamente que el pago fue rechazado.</p><div className="aa-detail-actions">{valido&&<Link className="aa-btn aa-btn-primary" to={`/pago/${id}`}>Consultar mi pedido</Link>}<Link className="aa-btn aa-btn-outline" to="/mi-cuenta">Mis pedidos</Link><Link className="aa-btn aa-btn-outline" to="/productos">Volver a la tienda</Link></div></section></main><Footer/></div>
}
