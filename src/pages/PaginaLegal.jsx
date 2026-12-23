import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { politicasAlma } from '../data/politicasAlma'
import { VERSION_CONDICIONES } from '../utils/condicionesCompra'
import { correoComercial } from '../utils/canalesContacto'

export default function PaginaLegal({ tipo }) {
  const pagina = politicasAlma[tipo]
  if (!pagina) return null
  return <div className="aa-home aa-legal-page"><Navbar/><main className="aa-wrap aa-section aa-legal-main">
    <nav className="aa-breadcrumb" aria-label="Ruta"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span aria-current="page">{pagina.titulo}</span></nav>
    <span className="aa-eyebrow">Alma Animal · Información legal</span>
    <h1>{pagina.titulo}</h1><p className="aa-info-lead">{pagina.intro}</p>
    <p className="aa-legal-draft" role="note"><strong>Versión para revisión ({VERSION_CONDICIONES}).</strong> Pendiente de aprobación de la titular y de completar los datos comerciales. No habilita ventas reales.</p>
    <div className="aa-legal-content">{pagina.secciones.map(([titulo, texto])=><section key={titulo}><h2>{titulo}</h2><p>{texto}</p></section>)}</div>
    <section className="aa-legal-content aa-legal-contact"><h2>Contacto</h2><p>Correo publicado: <a href={`mailto:${correoComercial}`}>{correoComercial}</a></p><Link to="/contacto">Ver canales de contacto</Link><button type="button" className="aa-btn aa-btn-outline" onClick={()=>window.print()}>Imprimir o guardar</button></section>
    <nav className="aa-legal-related" aria-label="Información legal relacionada"><Link to="/privacidad">Privacidad</Link><Link to="/terminos-y-condiciones">Términos y condiciones</Link><Link to="/envios-y-devoluciones">Envíos y devoluciones</Link></nav>
  </main><Footer/></div>
}
