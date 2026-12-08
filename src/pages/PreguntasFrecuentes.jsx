import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const grupos = [
  { titulo: 'Sobre los preparados', preguntas: [
    ['¿Cómo conozco las fórmulas?', 'En la tienda puedes consultar las familias por colores y leer las fichas de los productos. Antes de adquirir una fórmula floral, consulta a un veterinario.'],
    ['¿Los preparados reemplazan la atención veterinaria?', 'No. Los preparados florales no sustituyen el diagnóstico, la atención ni los tratamientos veterinarios.'],
    ['¿Qué significan los colores?', 'Identifican las familias del catálogo. No son una clasificación médica ni indican qué producto debe usar un animal con determinados síntomas.']
  ] },
  { titulo: 'Compras y despachos', preguntas: [
    ['¿Puedo comprar en este momento?', 'La tienda se encuentra en desarrollo. Los pagos reales todavía no están habilitados.'],
    ['¿Cómo funcionan los despachos?', 'Las regiones disponibles y el precio del despacho se consultan al preparar el pedido. Solo podrás elegir destinos que tengan una tarifa habilitada.'],
    ['¿Dónde puedo consultar mis pedidos?', 'Inicia sesión y entra en Mi cuenta. Allí podrás revisar tus pedidos y su estado, además del código de seguimiento cuando esté disponible.'],
    ['¿Puedo usar un cupón?', 'Puedes introducir un código de descuento al preparar el pedido. El servidor comprueba su vigencia y las condiciones aplicables antes de aceptar la reserva.']
  ] }
]

export default function PreguntasFrecuentes() {
  return <div className="aa-home">
    <Navbar />
    <main className="aa-wrap aa-section aa-info-page">
      <nav className="aa-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span aria-current="page">Preguntas frecuentes</span></nav>
      <span className="aa-eyebrow">Te orientamos</span>
      <h1>Preguntas frecuentes</h1>
      <p className="aa-info-lead">Resuelve tus dudas sobre Alma Animal, el catálogo y los pedidos.</p>
      <div className="aa-faq-page-grid">
        <div className="aa-faq-groups">{grupos.map(g => <section key={g.titulo} className="aa-info-card aa-faq-group"><h2>{g.titulo}</h2>{g.preguntas.map(([p,r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}</section>)}</div>
        <aside className="aa-info-card aa-help-links"><h2>¿Necesitas más información?</h2><p>Revisa las advertencias antes de elegir una fórmula o consulta nuestras guías de la tienda.</p><Link className="aa-btn aa-btn-outline" to="/informacion-importante">Información importante</Link><Link className="aa-text-link" to="/blogs">Información útil →</Link><Link className="aa-text-link" to="/contacto">Ir a contacto →</Link></aside>
      </div>
    </main>
    <Footer />
  </div>
}
