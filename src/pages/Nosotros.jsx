import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function Nosotros() {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return <div className="aa-home"><Navbar/><main>
    <section className="aa-info-hero"><div className="aa-wrap aa-info-split">
      <div><span className="aa-eyebrow">Nuestra esencia</span><h1>Sobre Alma Animal</h1><p className="aa-info-lead">Una propuesta de preparados florales para animales, con información clara y una atención cercana.</p><p>Alma Animal es un emprendimiento independiente dedicado a los preparados florales para animales. Aquí encontrarás nuestro catálogo, información sobre cada fórmula y su disponibilidad, en un espacio pensado para acompañarte en el cuidado responsable de tus animales.</p><Link className="aa-btn aa-btn-primary" to="/productos">Conoce los preparados</Link></div>
      <figure className="aa-about-photo"><img src="/images/alma-animal/acompanamiento-animal.webp" alt="Mujer junto a un bulldog francés y un frasco azul con gotero" width="1024" height="1024"/><figcaption>Imagen ilustrativa; no constituye una indicación de uso.</figcaption></figure>
    </div></section>
    <section className="aa-wrap aa-section"><span className="aa-eyebrow">Nuestra propuesta</span><h2>Lo que queremos ofrecerte</h2><div className="aa-info-grid">
      <article className="aa-info-card"><span className="aa-mini-index">01</span><h3>Información transparente</h3><p>Las fichas reúnen el contenido, los ingredientes y las advertencias de cada preparado.</p></article>
      <article className="aa-info-card"><span className="aa-mini-index">02</span><h3>Una experiencia sencilla</h3><p>Un catálogo fácil de recorrer, precios visibles y un historial de pedidos en tu cuenta.</p></article>
      <article className="aa-info-card"><span className="aa-mini-index">03</span><h3>Cuidado responsable</h3><p>Los preparados florales no sustituyen la atención veterinaria. Ante dudas sobre la salud de un animal, consulta a un profesional.</p></article>
    </div></section>
    <section className="aa-info-band"><div className="aa-wrap aa-section aa-info-split"><div><span className="aa-eyebrow">Nuestra filosofía</span><h2>Cercanía y cuidado responsable</h2><p>En Alma Animal creemos en la importancia de escuchar, informarse y respetar las necesidades de cada animal. Nuestro compromiso es ofrecer información clara sobre los preparados florales y una atención cercana a quienes visitan la tienda.</p></div><div className="aa-info-card"><h3>¿Tienes alguna duda?</h3><p>Consulta la información de la tienda y las preguntas frecuentes.</p><Link className="aa-btn aa-btn-outline" to="/blogs">Información útil</Link><Link className="aa-text-link aa-info-next" to="/contacto">Ir a contacto →</Link></div></div></section>
  </main><Footer/></div>
}
