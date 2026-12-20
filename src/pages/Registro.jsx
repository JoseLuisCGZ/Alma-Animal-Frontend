import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AccesoGoogle, { googleDisponible } from '../components/AccesoGoogle'
import { registrarCliente } from '../services/registroService'
import { validarEmailLogin } from '../utils/validacionesLogin'
import '../styles/alma.css'

const inicial = { nombre:'', apellidos:'', correo:'', contrasena:'', confirmarContrasena:'' }
export default function Registro() {
  const [metodo,setMetodo] = useState('correo')
  const [datos,setDatos] = useState(inicial)
  const [visible,setVisible] = useState(false)
  const [ocupado,setOcupado] = useState(false)
  const [error,setError] = useState('')
  const [creado,setCreado] = useState(false)
  const bloqueo = useRef(false)
  function elegirMetodo(nuevo) {
    if (ocupado || nuevo === metodo) return
    setError(''); setVisible(false); setDatos(inicial); setMetodo(nuevo)
  }
  const cambiar = e => setDatos(d => ({...d, [e.target.name]:e.target.value}))
  async function registrar(e) {
    e.preventDefault()
    if (bloqueo.current) return
    setError('')
    if (!datos.nombre.trim() || !datos.apellidos.trim()) { setError('Ingresa tu nombre y apellidos.'); return }
    const errorCorreo = validarEmailLogin(datos.correo)
    if (errorCorreo) { setError(errorCorreo); return }
    if (!datos.contrasena.trim() || datos.contrasena.length < 12 || datos.contrasena.length > 64 || new TextEncoder().encode(datos.contrasena).length > 72) {
      setError('Usa entre 12 y 64 caracteres y como máximo 72 bytes.'); return
    }
    if (datos.contrasena !== datos.confirmarContrasena) { setError('Las contraseñas no coinciden.'); return }
    bloqueo.current = true; setOcupado(true)
    try { await registrarCliente(datos); setDatos(inicial); setCreado(true) }
    catch(err) { setError(err.message || 'No se pudo crear la cuenta.') }
    finally { bloqueo.current=false; setOcupado(false) }
  }
  return <div className="aa-home aa-auth"><Navbar/><main className="aa-wrap aa-auth-layout aa-register-layout">
    <section className="aa-auth-intro"><span className="aa-eyebrow">Alma Animal</span><h1>Un espacio para ti y tus animales.</h1><p>Crea tu cuenta para consultar pedidos y realizar compras. Solo te pediremos los datos de despacho cuando los necesites.</p><img src="/images/alma-animal/cuidado-animal.webp" alt="Una persona junto a su perro en casa"/></section>
    <section className="aa-form-panel" aria-labelledby="register-title"><h2 id="register-title">{creado?'Cuenta creada':metodo==='google'?'Crear cuenta con Google':'Crear cuenta'}</h2>
      {creado?<><p role="status">Revisa tu correo para activar tu cuenta y establecer tu contraseña. Si no recibes el mensaje, puedes solicitar otro enlace.</p><Link to="/recuperar-cuenta" className="aa-btn aa-btn-primary">Solicitar enlace de activación</Link><Link to="/login" className="aa-text-link">Ir a iniciar sesión</Link></>:<>
      {googleDisponible && <div className="aa-register-methods" role="group" aria-label="Método de registro"><button type="button" aria-pressed={metodo==='correo'} disabled={ocupado} onClick={()=>elegirMetodo('correo')}>Correo y contraseña</button><button type="button" aria-pressed={metodo==='google'} disabled={ocupado} onClick={()=>elegirMetodo('google')}>Con Google</button></div>}
      {metodo==='google' ? <AccesoGoogle modo="registro" independiente/> : <><p>Completa los datos básicos de tu cuenta.</p><form className="aa-form" onSubmit={registrar}>
        <div className="aa-form-grid"><div><label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" autoComplete="given-name" required maxLength={50} value={datos.nombre} onChange={cambiar} disabled={ocupado}/></div><div><label htmlFor="apellidos">Apellidos</label><input id="apellidos" name="apellidos" autoComplete="family-name" required maxLength={100} value={datos.apellidos} onChange={cambiar} disabled={ocupado}/></div></div>
        <label htmlFor="correo">Correo electrónico</label><input id="correo" name="correo" type="email" autoComplete="email" required maxLength={100} value={datos.correo} onChange={cambiar} disabled={ocupado}/>
        <label htmlFor="contrasena">Contraseña</label><div className="aa-password"><input id="contrasena" name="contrasena" type={visible?'text':'password'} autoComplete="new-password" required minLength={12} maxLength={64} value={datos.contrasena} onChange={cambiar} aria-describedby="clave-ayuda" disabled={ocupado}/><button type="button" aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?'Ocultar':'Mostrar'}</button></div><small id="clave-ayuda">Utiliza al menos 12 caracteres. No reutilices la contraseña de tu correo.</small>
        <label htmlFor="confirmarContrasena">Confirmar contraseña</label><input id="confirmarContrasena" name="confirmarContrasena" type={visible?'text':'password'} autoComplete="new-password" required maxLength={64} value={datos.confirmarContrasena} onChange={cambiar} disabled={ocupado}/>
        {error&&<p role="alert" className="aa-form-error">{error}</p>}<button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado?'Creando cuenta…':'Crear mi cuenta'}</button>
      </form></>}<p className="aa-auth-switch">¿Ya tienes una cuenta? <Link to="/login">Iniciar sesión</Link></p></>}
    </section>
  </main><Footer/></div>
}
