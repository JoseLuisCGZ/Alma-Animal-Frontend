import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { contactoInicial, validarContactoAlma } from '../utils/contactoAlma'

export default function Contacto() {
  const [datos, setDatos] = useState(contactoInicial)
  const [tocados, setTocados] = useState({})
  const [validado, setValidado] = useState(false)
  const errores = validarContactoAlma(datos)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  function cambiar(e) {
    const { name, value } = e.target
    setDatos(prev => ({ ...prev, [name]: value }))
    setValidado(false)
  }
  function validar(e) {
    e.preventDefault()
    setTocados({ nombre: true, correo: true, comentario: true })
    setValidado(!Object.values(errores).some(Boolean))
  }
  const error = campo => tocados[campo] && errores[campo]
  const propsCampo = campo => ({ id: `contacto-${campo}`, name: campo, value: datos[campo], onChange: cambiar, onBlur: () => setTocados(prev => ({...prev,[campo]:true})), 'aria-invalid': Boolean(error(campo)), 'aria-describedby': error(campo) ? `contacto-error-${campo}` : undefined })
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-info-page"><span className="aa-eyebrow">Estamos para orientarte</span><h1>Contacto</h1><p className="aa-info-lead">¿Tienes preguntas sobre el catálogo o la tienda?</p><div className="aa-contact-layout">
    <div className="aa-info-card"><h2>Información de atención</h2><p>Los canales oficiales de Alma Animal se publicarán cuando estén confirmados. El envío de consultas todavía no está habilitado.</p><h3>Antes de escribir</h3><p>Revisa las preguntas frecuentes y las fichas de los productos. Para dudas de salud de tu animal, consulta a un veterinario.</p><Link to="/preguntas-frecuentes" className="aa-text-link aa-info-next">Preguntas frecuentes →</Link><Link to="/blogs" className="aa-text-link aa-info-next">Información útil →</Link></div>
    <form className="aa-form-panel aa-contact-form" noValidate onSubmit={validar}><h2>Formulario de consulta</h2><p className="aa-info-caption">Versión de demostración: utiliza únicamente datos ficticios. No se enviará ni almacenará el mensaje.</p>
      <label htmlFor="contacto-nombre">Nombre</label><input className="aa-input" {...propsCampo('nombre')} maxLength={100} autoComplete="off" required/>{error('nombre') && <p id="contacto-error-nombre" className="aa-contact-error" role="alert">{errores.nombre}</p>}
      <label htmlFor="contacto-correo">Correo electrónico</label><input className="aa-input" {...propsCampo('correo')} type="email" maxLength={100} autoComplete="off" required/>{error('correo') && <p id="contacto-error-correo" className="aa-contact-error" role="alert">{errores.correo}</p>}
      <label htmlFor="contacto-comentario">Comentario</label><textarea className="aa-input" {...propsCampo('comentario')} maxLength={500} rows={5} required/><small>{datos.comentario.length}/500 caracteres</small>{error('comentario') && <p id="contacto-error-comentario" className="aa-contact-error" role="alert">{errores.comentario}</p>}
      <div className="aa-hero-actions"><button className="aa-btn aa-btn-primary" type="submit">Validar consulta de prueba</button><button className="aa-btn aa-btn-outline" type="button" onClick={() => {setDatos(contactoInicial);setTocados({});setValidado(false)}}>Limpiar</button></div>
      {validado && <p className="aa-message" role="status">Datos validados correctamente. No se ha enviado ningún mensaje.</p>}
    </form>
  </div></main><Footer/></div>
}
