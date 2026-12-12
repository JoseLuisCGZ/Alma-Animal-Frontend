import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LogoAlma from '../components/LogoAlma'
import DestacadosInicio from '../components/DestacadosInicio'

const accesos = [
  { numero: '01', titulo: 'Nuestra tienda', texto: 'Descubre las fórmulas y sus familias por colores.', ruta: '/productos', enlace: 'Ver catálogo' },
  { numero: '02', titulo: 'Antes de elegir', texto: 'Conoce las advertencias y la importancia de la evaluación veterinaria.', ruta: '/informacion-importante', enlace: 'Leer información importante' },
  { numero: '03', titulo: '¿Tienes dudas?', texto: 'Encuentra respuestas sobre la tienda, los pedidos y los despachos.', ruta: '/preguntas-frecuentes', enlace: 'Ver preguntas frecuentes' }
]

export default function Home() {
  return (
    <div className="aa-home">
      <Navbar />
      <main>
        <section className="aa-hero">
          <div className="aa-wrap aa-hero-grid">
            <div className="aa-hero-copy">
              <div className="aa-hero-brand">
                <LogoAlma className="aa-logo-hero" size={144} />
                <span className="aa-eyebrow">Cuidado animal · Alma Animal</span>
              </div>
              <h1>Bienestar inspirado<br className="aa-desktop-break"/> en la naturaleza.</h1>
              <p>Conoce nuestros preparados florales y encuentra información para elegir con tranquilidad.</p>
              <div className="aa-hero-actions"><Link className="aa-btn aa-btn-primary" to="/productos">Explorar tienda</Link><Link className="aa-btn aa-btn-outline" to="/nosotros">Conoce Alma Animal</Link></div>
              <span className="aa-hero-note">Tienda en desarrollo · Sin pagos reales por el momento</span>
            </div>
            <figure className="aa-hero-photo"><img src="/images/alma-animal/cuidado-animal.webp" alt="Una mujer acompaña a un perro pug y sostiene un frasco azul con gotero" width="1024" height="1024" fetchPriority="high"/><figcaption>Imagen ilustrativa de cuidado animal.</figcaption></figure>
          </div>
        </section>
        <DestacadosInicio />
        <section className="aa-wrap aa-section aa-home-access" aria-labelledby="accesos-inicio">
          <span className="aa-eyebrow">Explora Alma Animal</span>
          <h2 id="accesos-inicio">Todo a tu alcance</h2>
          <div className="aa-info-grid">
            {accesos.map(a => <article className="aa-info-card aa-home-access-card" key={a.ruta}>
              <span className="aa-mini-index">{a.numero}</span>
              <h3>{a.titulo}</h3>
              <p>{a.texto}</p>
              <Link className="aa-text-link" to={a.ruta}>{a.enlace} →</Link>
            </article>)}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
