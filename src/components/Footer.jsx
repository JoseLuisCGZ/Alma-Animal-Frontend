import { Link } from 'react-router-dom'
import LogoAlma from './LogoAlma'
import MediosPagoFooter from './MediosPagoFooter'
import '../styles/alma.css'

export default function Footer() {
  return (
      <footer className="aa-footer">
        <div className="aa-wrap aa-footer-grid">
          <div>
            <Link className="aa-brand aa-brand--logo" to="/">
              <LogoAlma className="aa-logo-footer" size={76} lazy />
              <span className="aa-brand-name">alma<span> animal</span></span>
            </Link>
            <p>Preparados florales para animales.</p>
            <MediosPagoFooter/>
          </div>
          <div><h2>Explorar</h2><Link to="/productos">Tienda</Link><Link to="/nosotros">Sobre Alma Animal</Link><Link to="/preguntas-frecuentes">Preguntas frecuentes</Link><Link to="/blogs">Información útil</Link><Link to="/informacion-importante">Información importante</Link></div>
          <div><h2>Tu cuenta</h2><Link to="/mi-cuenta">Mi cuenta</Link><Link to="/carrito">Carrito</Link><Link to="/contacto">Contacto</Link></div>
          <div><h2>Información legal</h2><Link to="/privacidad">Política de privacidad</Link><Link to="/terminos-y-condiciones">Términos y condiciones</Link><Link to="/envios-y-devoluciones">Envíos y devoluciones</Link></div>
        </div>
        <div className="aa-wrap aa-footer-bottom">© {new Date().getFullYear()} Alma Animal</div>
      </footer>
  )
}
