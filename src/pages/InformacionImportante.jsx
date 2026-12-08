import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { InformacionImportante as AvisoVeterinario } from '../components/GuiaFormulas'

export default function InformacionImportante() {
  return <div className="aa-home">
    <Navbar />
    <main className="aa-wrap aa-section aa-info-page aa-important-page">
      <nav className="aa-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span aria-current="page">Información importante</span></nav>
      <span className="aa-eyebrow">Cuidado responsable</span>
      <h1>Información importante</h1>
      <p className="aa-info-lead">Lee estas orientaciones antes de adquirir una fórmula floral para tu animal.</p>
      <AvisoVeterinario completa />
      <div className="aa-info-grid aa-important-grid">
        <article className="aa-info-card"><span className="aa-mini-index">01</span><h3>Consulta veterinaria</h3><p>Antes de elegir un preparado, consulta a un veterinario. No atribuyas síntomas físicos o cambios de conducta a una causa emocional sin una evaluación profesional.</p></article>
        <article className="aa-info-card"><span className="aa-mini-index">02</span><h3>Revisa la ficha</h3><p>Consulta los ingredientes, contenido, modo de uso y advertencias de cada producto. Los colores del catálogo identifican familias, no diagnósticos ni tratamientos.</p></article>
        <article className="aa-info-card"><span className="aa-mini-index">03</span><h3>Prioriza la salud</h3><p>No suspendas ni retrases un tratamiento veterinario por utilizar preparados florales. Busca atención urgente si el animal presenta convulsiones, dificultad para respirar, dolor intenso o pérdida repentina de movilidad.</p></article>
      </div>
      <div className="aa-hero-actions"><Link className="aa-btn aa-btn-primary" to="/productos">Ir a la tienda</Link><Link className="aa-btn aa-btn-outline" to="/preguntas-frecuentes">Preguntas frecuentes</Link></div>
    </main>
    <Footer />
  </div>
}
