import { Link } from 'react-router-dom'
import '../styles/alma-pago-unificado.css'

export default function AceptacionCompra({aceptadas,cambiar,ocupado}) {
  return <div className="aa-compra-aceptacion">
    <p>Antes de continuar, consulta los <Link to="/terminos-y-condiciones" target="_blank" rel="noopener noreferrer">términos de compra</Link>, las condiciones de <Link to="/envios-y-devoluciones" target="_blank" rel="noopener noreferrer">envío y devoluciones</Link> y la <Link to="/privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</Link>.</p>
    <label><input type="checkbox" required checked={aceptadas} disabled={ocupado} onChange={e=>cambiar(e.target.checked)}/><span>He leído y acepto las condiciones de compra, envío y devoluciones.</span></label>
  </div>
}
