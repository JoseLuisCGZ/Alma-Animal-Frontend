import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import DestacadosInicio from '../components/DestacadosInicio'

const accesos = [
  { tipo:'hoja', titulo:'Preparados florales', texto:'Explora nuestras familias por colores.', ruta:'/productos' },
  { tipo:'corazon', titulo:'Cuidado responsable', texto:'Información importante antes de elegir.', ruta:'/informacion-importante' },
  { tipo:'camion', titulo:'Pedidos y despachos', texto:'Consulta las opciones de entrega.', ruta:'/preguntas-frecuentes' }
]
function Icono({ tipo }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {tipo==='hoja'?<><path d="M10 38c0-21 13-29 31-29 0 18-10 31-27 28M10 38l20-20M19 29V19M26 22h9"/></>:tipo==='corazon'?<path d="M24 39 8 23C-2 13 12 3 24 15 36 3 50 13 40 23Z"/>:<><path d="M4 12h25v22H4zM29 20h8l7 8v6H29"/><circle cx="12" cy="35" r="4" fill="white"/><circle cx="36" cy="35" r="4" fill="white"/><path d="M4 19H1M4 26H1"/></>}
  </svg>
}
export default function Home() {
  return <div className="aa-home aa-commerce-home">
    <Navbar/>
    <main>
      <section className="aa-hero aa-commerce-hero" aria-labelledby="inicio-titulo">
        <img className="aa-commerce-hero-image" src="/images/alma-animal/coleccion-visual/banner-cuidado.webp" alt="Una persona junto a un perro y un frasco azul de preparado floral" width="1600" height="800" fetchPriority="high"/>
        <div className="aa-wrap aa-commerce-hero-inner"><div className="aa-commerce-hero-copy">
          <span className="aa-commerce-kicker">Alma Animal · Cuidado y naturaleza</span>
          <h1 id="inicio-titulo">Bienestar inspirado<br/> en la naturaleza.</h1>
          <p>Descubre nuestros preparados florales para animales. Conoce sus familias y elige con información.</p>
          <div className="aa-hero-actions"><Link className="aa-btn aa-btn-primary" to="/productos">Explorar tienda <span aria-hidden="true">→</span></Link><Link className="aa-btn aa-btn-outline" to="/nosotros">Conoce nuestra historia</Link></div>
          <small>Compras en modo de prueba · Sin cobros reales</small>
        </div></div>
      </section>
      <section className="aa-commerce-benefits" aria-label="Explora Alma Animal"><div className="aa-wrap aa-commerce-benefit-grid">
        {accesos.map(a=><Link key={a.ruta} to={a.ruta}><Icono tipo={a.tipo}/><div><strong>{a.titulo}</strong><span>{a.texto}</span></div></Link>)}
      </div></section>
      <DestacadosInicio/>
      <section className="aa-wrap aa-section aa-photo-collection" aria-labelledby="coleccion-titulo">
        <div className="aa-section-head"><div><span className="aa-eyebrow">Alma Animal</span><h2 id="coleccion-titulo">Cuidado en cada momento</h2></div></div>
        <div className="row g-3 g-lg-4">
          {[
            { imagen:'preparados-florales.webp', alt:'Perro descansando junto a un frasco azul y flores', titulo:'Nuestros preparados', ruta:'/productos' },
            { imagen:'cuidado-responsable.webp', alt:'Una persona acompaña a su perro en casa', titulo:'Cuidado responsable', ruta:'/informacion-importante' },
            { imagen:'momentos-en-casa.webp', alt:'Perro sobre una manta junto a un frasco azul', titulo:'Conoce Alma Animal', ruta:'/nosotros' }
          ].map(a => <div className="col-12 col-sm-6 col-lg-4" key={a.ruta}><Link className="aa-photo-link" to={a.ruta}><div className="aa-photo-media"><img src={`/images/alma-animal/coleccion-visual/${a.imagen}`} alt={a.alt} width="850" height="850" loading="lazy" decoding="async"/></div><span>{a.titulo}<span aria-hidden="true">→</span></span></Link></div>)}
        </div>
        <small className="aa-photo-caption">Imágenes ilustrativas. Los preparados florales no sustituyen la atención veterinaria.</small>
      </section>
      <section className="aa-wrap aa-commerce-story" aria-labelledby="historia-titulo">
        <img src="/images/alma-animal/coleccion-visual/historia-compania.webp" alt="Una persona acaricia a su perro en casa" width="1050" height="941" loading="lazy" decoding="async"/>
        <div><span className="aa-eyebrow">Sobre Alma Animal</span><h2 id="historia-titulo">Ellos también son familia.</h2><p>Un espacio dedicado a quienes desean acompañar el cuidado de sus animales y conocer nuestros preparados florales.</p><p>Encuentra información sobre el uso de las fórmulas y las precauciones que debes considerar.</p><Link className="aa-btn aa-btn-primary" to="/nosotros">Conoce nuestra historia</Link></div>
      </section>
      <section className="aa-commerce-help"><div className="aa-wrap"><div><h2>¿Tienes alguna pregunta?</h2><p>Conoce nuestra información útil o envíanos una consulta.</p></div><div><Link className="aa-btn aa-btn-outline" to="/blogs">Información útil</Link><Link className="aa-btn aa-btn-primary" to="/contacto">Contacto</Link></div></div></section>
    </main>
    <Footer/>
  </div>
}
