import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { blogs } from '../data/blogs'

export default function BlogDetalle() {
  const { slug } = useParams()
  const blog = blogs.find(b => b.slug === slug)
  useEffect(() => { window.scrollTo(0, 0) }, [slug])
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-info-page"><Link className="aa-text-link" to="/blogs">← Volver a información útil</Link>{blog ? <article className="aa-article"><span className="aa-eyebrow">Guía · Alma Animal</span><h1>{blog.titulo}</h1><p className="aa-info-lead">{blog.descripcion}</p><figure className="aa-article-figure"><img src={blog.imagen} alt={blog.alt} width="1024" height="1024"/><figcaption>Imagen ilustrativa, no constituye una indicación de uso.</figcaption></figure>{blog.secciones.map(s => <section key={s.titulo}><h2>{s.titulo}</h2><p>{s.texto}</p></section>)}<Link className="aa-btn aa-btn-primary" to="/productos">Explorar tienda</Link></article> : <div className="aa-message"><h1>Guía no encontrada</h1><p>El contenido solicitado no está disponible.</p><Link to="/blogs" className="aa-btn aa-btn-outline">Ver las guías</Link></div>}</main><Footer/></div>
}
