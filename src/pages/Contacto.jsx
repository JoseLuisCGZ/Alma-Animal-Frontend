import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { IconoWhatsApp, enlaceWhatsApp } from '../components/WhatsAppFlotante'
import { correoComercial } from '../utils/canalesContacto'
import '../styles/whatsapp.css'

export default function Contacto() {
  return (
    <div className="aa-home">
      <Navbar />
      <main className="aa-wrap aa-section aa-info-page aa-contact-channels">
        <header className="aa-contact-intro">
          <span className="aa-eyebrow">Estamos para orientarte</span>
          <h1>Contacto</h1>
          <p className="aa-info-lead">¿Cómo podemos ayudarte? Consulta sobre nuestros preparados, compras y despachos.</p>
        </header>
        <div className="aa-contact-channel-grid">
          <section className="aa-info-card aa-contact-channel">
            <div className="aa-contact-icon aa-contact-icon-wa"><IconoWhatsApp size={32} /></div>
            <h2>WhatsApp</h2>
            <p>Conversa directamente con Alma Animal para resolver tus dudas sobre los productos y pedidos.</p>
            {enlaceWhatsApp ? (
              <a className="aa-btn aa-contact-wa-button" href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer">
                <IconoWhatsApp size={21} /> Iniciar conversación
              </a>
            ) : (
              <div className="aa-contact-unavailable" role="status">Próximamente disponible. Mientras tanto, escríbenos por correo.</div>
            )}
          </section>
          <section className="aa-info-card aa-contact-channel">
            <div className="aa-contact-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></div>
            <h2>Correo electrónico</h2>
            <p>Envíanos tus consultas, sugerencias o reclamos por correo.</p>
            <p className="aa-contact-email">{correoComercial}</p>
            <a className="aa-btn aa-btn-primary aa-contact-action" href={`mailto:${correoComercial}`}>Enviar correo</a>
          </section>
        </div>
        <section className="aa-info-card aa-contact-extra">
          <h2>Antes de escribir</h2>
          <p>Revisa las preguntas frecuentes y las fichas de los productos. Para dudas de salud de tu animal, consulta a un veterinario.</p>
          <div className="aa-contact-links">
            <Link className="aa-text-link" to="/preguntas-frecuentes">Preguntas frecuentes →</Link>
            <Link className="aa-text-link" to="/blogs">Información útil →</Link>
            <Link className="aa-text-link" to="/mi-cuenta">Consultar mis pedidos →</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
