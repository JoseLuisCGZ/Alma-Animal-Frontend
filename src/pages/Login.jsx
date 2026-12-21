import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AccesoGoogle from '../components/AccesoGoogle'
import { iniciarSesion } from '../services/authService'
import { guardarSesion } from '../services/sesionService'
import '../styles/alma.css'

export default function Login() {
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  async function entrar(e) {
    e.preventDefault()
    if (ocupado) return
    setError(''); setOcupado(true)
    try {
      const { usuario, expiraEn } = await iniciarSesion(correo, contrasena)
      guardarSesion(usuario, expiraEn)
      navigate(['Administrador','Vendedor'].includes(usuario.tipoUsuario) ? '/admin' : '/mi-cuenta', { replace: true })
    } catch (err) { setError(err.message || 'No se pudo iniciar sesión.') }
    finally { setOcupado(false) }
  }
  return <div className="aa-home aa-auth"><Navbar/><main className="aa-wrap aa-auth-layout">
    <section className="aa-auth-intro"><span className="aa-eyebrow">Tu espacio personal</span><h1>Qué bueno tenerte aquí.</h1><p>Accede a tu cuenta para consultar tus pedidos y continuar explorando Alma Animal.</p><img src="/images/alma-animal/acompanamiento-animal.webp" alt="Una persona acompañando a su perro en casa"/></section>
    <section className="aa-form-panel" aria-labelledby="login-title"><h2 id="login-title">Iniciar sesión</h2><p>Ingresa con tu correo y contraseña.</p>
      <form onSubmit={entrar} className="aa-form">
        <label htmlFor="correo">Correo electrónico</label><input id="correo" name="correo" type="email" autoComplete="email" required maxLength={100} value={correo} onChange={e=>setCorreo(e.target.value)}/>
        <label htmlFor="contrasena">Contraseña</label><div className="aa-password"><input id="contrasena" name="contrasena" type={visible?'text':'password'} autoComplete="current-password" required value={contrasena} onChange={e=>setContrasena(e.target.value)}/><button type="button" aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?'Ocultar':'Mostrar'}</button></div>
        {error&&<p className="aa-form-error" role="alert">{error}</p>}
        <button className="aa-btn aa-btn-primary" type="submit" disabled={ocupado}>{ocupado?'Ingresando…':'Ingresar'}</button>
      </form><Link className="aa-text-link" to="/recuperar-cuenta">¿Olvidaste tu contraseña o necesitas activar tu cuenta?</Link><AccesoGoogle modo="login"/><p className="aa-auth-switch">¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link></p><Link className="aa-text-link" to="/productos">Volver a la tienda</Link>
    </section>
  </main><Footer/></div>
}
