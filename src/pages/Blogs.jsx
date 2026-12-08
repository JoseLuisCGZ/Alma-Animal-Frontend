import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { blogs } from '../data/blogs'

export default function Blogs() {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-info-page"><span className="aa-eyebrow">Guías de la tienda</span><h1>Información útil</h1><p className="aa-info-lead">Conoce el catálogo y aprende a navegar por Alma Animal.</p><div className="aa-editorial-grid">{blogs.map(b => <article key={b.slug} className="aa-editorial-card"><Link to={`/blogs/${b.slug}`} className="aa-editorial-image"><img src={b.imagen} alt={b.alt} width="1024" height="1024" loading="lazy"/></Link><div><span className="aa-eyebrow">Guía · Alma Animal</span><h2><Link to={`/blogs/${b.slug}`}>{b.titulo}</Link></h2><p>{b.descripcion}</p><Link className="aa-text-link" to={`/blogs/${b.slug}`} aria-label={`Leer ${b.titulo}`}>Leer guía →</Link></div></article>)}</div><p className="aa-info-caption">Las fotografías son ilustrativas y no constituyen instrucciones de uso.</p><Link className="aa-btn aa-btn-outline" to="/preguntas-frecuentes">Preguntas frecuentes</Link></main><Footer/></div>
}
