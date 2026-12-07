import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductoCard from '../components/ProductoCard'
import LogoAlma from '../components/LogoAlma'
import { obtenerProductos } from '../services/productosService'
import { agregarAlCarrito } from '../services/carritoService'

const preguntas = [
  ['¿Cómo elijo un preparado?', 'Consulta el propósito, los ingredientes, el modo de uso y las advertencias de cada producto en su ficha. Si tienes dudas sobre la salud de tu animal, consulta a un profesional veterinario.'],
  ['¿Los preparados reemplazan la atención veterinaria?', 'No. Los preparados florales no sustituyen el diagnóstico ni el tratamiento veterinario.'],
  ['¿Cómo funcionan los despachos?', 'Las regiones disponibles y los costos se configurarán en la tienda. El importe del despacho se muestra al preparar el pedido de prueba.'],
  ['¿Puedo comprar en este momento?', 'La tienda se encuentra en desarrollo. Los pagos reales todavía no están habilitados.']
]

export default function Home() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('cargando')
  const [intento, setIntento] = useState(0)
  const { hash } = useLocation()
  useEffect(() => {
    let vigente = true
    obtenerProductos().then(datos => {
      if (!vigente) return
      setProductos(datos.filter(p => p.activo !== false))
      setEstado('listo')
    }).catch(() => { if (vigente) setEstado('error') })
    return () => { vigente = false }
  }, [intento])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto' })
    else window.scrollTo(0, 0)
  }, [hash])
  const destacados = productos.filter(p => p.destacado)
  const seleccion = (destacados.length ? destacados : productos).slice(0, 3)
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
        <section className="aa-wrap aa-section aa-benefits" aria-label="Información de la tienda">
          <div><span className="aa-mini-index">01</span><h2>Información clara</h2><p>Consulta el contenido y las indicaciones de cada preparado.</p></div>
          <div><span className="aa-mini-index">02</span><h2>Compra con tranquilidad</h2><p>Revisa los productos y sus precios antes de decidir.</p></div>
          <div><span className="aa-mini-index">03</span><h2>Despachos por región</h2><p>La disponibilidad de envío se informará según tu ubicación.</p></div>
        </section>
        <section className="aa-wrap aa-section" id="destacados">
          <div className="aa-section-head"><div><span className="aa-eyebrow">Nuestra tienda</span><h2>{destacados.length ? 'Preparados destacados' : 'Explora nuestros preparados'}</h2></div><Link className="aa-text-link" to="/productos">Ver todos los productos →</Link></div>
          {estado === 'cargando' && <p role="status">Cargando productos…</p>}
          {estado === 'error' && <div className="aa-message" role="alert"><p>No pudimos cargar el catálogo. Comprueba la conexión e inténtalo de nuevo.</p><button type="button" className="aa-btn aa-btn-outline" onClick={() => { setEstado('cargando'); setIntento(n => n + 1) }}>Reintentar</button></div>}
          {estado === 'listo' && (seleccion.length ? <div className="aa-product-grid">{seleccion.map(p => <ProductoCard key={p.id} producto={p} onAgregar={agregarAlCarrito}/>)}</div> : <p className="aa-message">Próximamente encontrarás nuestros preparados en esta tienda.</p>)}
        </section>
        <section className="aa-about" id="sobre"><div className="aa-wrap aa-section aa-about-photo-grid"><figure className="aa-about-photo"><img src="/images/alma-animal/acompanamiento-animal.webp" alt="Una mujer junto a un bulldog francés, un frasco azul y un plato de alimento" width="1024" height="1024" loading="lazy"/><figcaption>Imagen ilustrativa; no constituye una indicación de uso.</figcaption></figure><div><span className="aa-eyebrow">Nuestra esencia</span><h2>Sobre Alma Animal</h2><p>Alma Animal es una iniciativa dedicada a los preparados florales para animales, con una propuesta centrada en información clara y un trato cercano.</p><p>Conoce nuestra propuesta y los principios de la tienda.</p><Link className="aa-text-link" to="/nosotros">Más sobre Alma Animal →</Link></div></div></section>
        <section className="aa-wrap aa-section aa-faq" id="preguntas"><div><span className="aa-eyebrow">Información útil</span><h2>Preguntas frecuentes</h2></div><div>{preguntas.map(([pregunta,respuesta]) => <details key={pregunta}><summary>{pregunta}</summary><p>{respuesta}</p></details>)}<Link className="aa-text-link aa-info-next" to="/blogs">Ver guías de la tienda →</Link></div></section>
        <section className="aa-contact" id="contacto"><div className="aa-wrap aa-section"><span className="aa-eyebrow">Estamos preparando la tienda</span><h2>Contacto</h2><p>Próximamente publicaremos los canales oficiales de atención de Alma Animal.</p><Link className="aa-btn aa-btn-outline aa-info-next" to="/contacto">Ir a contacto</Link></div></section>
      </main>
      <Footer />
    </div>
  )
}
