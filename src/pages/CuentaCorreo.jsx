import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { solicitarEnlace, confirmarCuenta } from '../services/cuentaCorreoService'
import { sincronizarSesion } from '../services/sesionService'
import '../styles/alma.css'

export default function CuentaCorreo({ confirmar = false }) {
  const [token,setToken] = useState(() => confirmar ? new URLSearchParams(window.location.hash.slice(1)).get('token') || '' : '')
  const [correo,setCorreo] = useState('')
  const [clave,setClave] = useState('')
  const [repetir,setRepetir] = useState('')
  const [ocupado,setOcupado] = useState(false)
  const [listo,setListo] = useState(false)
  const [error,setError] = useState('')
  const bloqueo=useRef(false)
  useEffect(() => {
    if (confirmar && window.location.hash) window.history.replaceState(window.history.state,'',window.location.pathname + window.location.search)
  },[confirmar])
  async function enviar(e) {
    e.preventDefault(); if(bloqueo.current) return
    setError('')
    if (confirmar && (!/^[A-Za-z0-9_-]{43}$/.test(token) || clave!==repetir || clave.trim()==='' || clave.length<12 || clave.length>64 || new TextEncoder().encode(clave).length>72)) {
      setError('Comprueba el enlace y utiliza una contraseña de 12 a 64 caracteres (máximo 72 bytes). Ambas contraseñas deben coincidir.'); return
    }
    bloqueo.current=true; setOcupado(true)
    try {
      if (confirmar) { await confirmarCuenta(token,clave); setToken(''); setClave(''); setRepetir(''); await sincronizarSesion() }
      else { await solicitarEnlace(correo); setCorreo('') }
      setListo(true)
    } catch(e) { setError(e.message || 'No se pudo completar la solicitud.') }
    finally { bloqueo.current=false; setOcupado(false) }
  }
  return <div className="aa-home aa-auth"><Navbar/><main className="aa-wrap aa-auth-layout">
    <section className="aa-auth-intro"><span className="aa-eyebrow">Tu espacio personal</span><h1>Protege tu cuenta.</h1><p>Activa tu correo o recupera el acceso a Alma Animal de forma segura.</p><img src="/images/alma-animal/acompanamiento-animal.webp" alt="Una persona acompañando a su perro en casa"/></section>
    <section className="aa-form-panel"><h2>{confirmar?'Establecer contraseña':'Activar o recuperar cuenta'}</h2>
      {listo ? <><p role="status">{confirmar?'Contraseña actualizada. Ya puedes iniciar sesión.':'Si existe una cuenta de cliente elegible, recibirás un correo con instrucciones. Revisa también el correo no deseado.'}</p><Link to="/login" className="aa-btn aa-btn-primary">Iniciar sesión</Link></> : confirmar && !token ? <><p>Abre el enlace recibido por correo. Si venció o recargaste esta página, vuelve a abrir el enlace original o solicita otro.</p><Link to="/recuperar-cuenta" className="aa-btn aa-btn-primary">Solicitar enlace</Link></> : <form className="aa-form" onSubmit={enviar}>
        {confirmar ? <><label htmlFor="clave-nueva">Nueva contraseña</label><input id="clave-nueva" type="password" autoComplete="new-password" minLength={12} maxLength={64} required value={clave} onChange={e=>setClave(e.target.value)} disabled={ocupado}/><label htmlFor="clave-repetir">Repite la contraseña</label><input id="clave-repetir" type="password" autoComplete="new-password" minLength={12} maxLength={64} required value={repetir} onChange={e=>setRepetir(e.target.value)} disabled={ocupado}/></> : <><label htmlFor="correo-cuenta">Correo electrónico</label><input id="correo-cuenta" type="email" autoComplete="email" maxLength={100} required value={correo} onChange={e=>setCorreo(e.target.value)} disabled={ocupado}/></>}
        {error&&<p className="aa-form-error" role="alert">{error}</p>}<button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado?'Procesando…':confirmar?'Guardar contraseña':'Enviar enlace'}</button>
      </form>}
      <p className="aa-auth-switch"><Link to="/login">Volver a iniciar sesión</Link></p>{confirmar&&<Link className="aa-text-link" to="/recuperar-cuenta">Solicitar otro enlace</Link>}
    </section></main><Footer/></div>
}
