import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AccesoGoogle, { googleDisponible } from '../components/AccesoGoogle'
import { registrarCliente } from '../services/registroService'
import { runValido, normalizarRun } from '../utils/validacionesRegistro'
import DatosDespachoRegistro from '../components/DatosDespachoRegistro'
import { despachoInicial, despachoRegistroValido, correoAcademicoValido } from '../utils/datosDespacho'
import '../styles/alma.css'

const inicial = { nombre:'', apellidos:'', run:'', correo:'', contrasena:'', confirmarContrasena:'', ...despachoInicial }
export default function Registro() {
  const [metodo, setMetodo] = useState('correo')
  const [datos, setDatos] = useState(inicial)
  const [visible, setVisible] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [creado, setCreado] = useState(false)
  function elegirMetodo(nuevo) {
    if (ocupado || nuevo === metodo) return
    setError(''); setVisible(false); setDatos(inicial); setMetodo(nuevo)
  }
  const cambiar = e => setDatos(d=>({...d,[e.target.name]:e.target.value,...(e.target.name==='region'?{comuna:''}:{})}))
  async function registrar(e) {
    e.preventDefault()
    if (ocupado) return
    setError('')
    if (!datos.nombre.trim() || !datos.apellidos.trim()) { setError('Ingresa tu nombre y apellidos.'); return }
    if (!runValido(datos.run)) { setError('El RUN ingresado no es válido. Revisa el número y su dígito verificador.'); return }
    if (datos.contrasena.length < 6 || datos.contrasena.length > 20 || new TextEncoder().encode(datos.contrasena).length > 72 || !datos.contrasena.trim()) { setError('La contraseña debe tener entre 6 y 20 caracteres, no estar en blanco y ocupar como máximo 72 bytes.'); return }
    if (datos.contrasena !== datos.confirmarContrasena) { setError('Las contraseñas no coinciden.'); return }
    if (!correoAcademicoValido(datos.correo)) { setError('Utiliza un correo Gmail o Duoc permitido.'); return }
    if (!despachoRegistroValido(datos)) { setError('Completa región, comuna y dirección.'); return }
    setOcupado(true)
    try {
      await registrarCliente({...datos,run:normalizarRun(datos.run)})
      setDatos(inicial); setCreado(true)
    } catch(err) { setError(err.message || 'No se pudo crear la cuenta.') }
    finally { setOcupado(false) }
  }
  return <div className="aa-home aa-auth"><Navbar/><main className="aa-wrap aa-auth-layout aa-register-layout">
    <section className="aa-auth-intro"><span className="aa-eyebrow">Alma Animal</span><h1>Un espacio para ti y tus animales.</h1><p>Crea tu cuenta para consultar pedidos y preparar tus futuras compras. Guarda tus datos de despacho para agilizar futuras compras.</p><img src="/images/alma-animal/cuidado-animal.webp" alt="Una persona junto a su perro en casa"/></section>
    <section className="aa-form-panel" aria-labelledby="register-title"><h2 id="register-title">{creado?'Cuenta creada':metodo==='google'?'Crear cuenta con Google':'Crear cuenta'}</h2>
      {creado?<><p role="status">Tu cuenta está lista. Ya puedes iniciar sesión con tu correo y contraseña.</p><Link to="/login" className="aa-btn aa-btn-primary">Iniciar sesión</Link></>:<>
      {googleDisponible && <div className="aa-register-methods" role="group" aria-label="Método de registro">
        <button type="button" aria-pressed={metodo==='correo'} disabled={ocupado} onClick={()=>elegirMetodo('correo')}>Correo y contraseña</button>
        <button type="button" aria-pressed={metodo==='google'} disabled={ocupado} onClick={()=>elegirMetodo('google')}>Con Google</button>
      </div>}
      {metodo==='google' ? <AccesoGoogle modo="registro" independiente/> : <><p>Completa tus datos para registrarte como cliente.</p><form className="aa-form" onSubmit={registrar}>
        <div className="aa-form-grid"><div><label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" autoComplete="given-name" required maxLength={50} value={datos.nombre} onChange={cambiar}/></div><div><label htmlFor="apellidos">Apellidos</label><input id="apellidos" name="apellidos" autoComplete="family-name" required maxLength={100} value={datos.apellidos} onChange={cambiar}/></div></div>
        <label htmlFor="run">RUN / RUT</label><input id="run" name="run" required maxLength={12} placeholder="12345678-5" value={datos.run} onChange={cambiar} aria-describedby="run-ayuda"/><small id="run-ayuda">Requerido por el registro de esta versión.</small>
        <label htmlFor="correo">Correo electrónico</label><input id="correo" name="correo" type="email" autoComplete="email" required maxLength={100} value={datos.correo} onChange={cambiar}/>
        <label htmlFor="contrasena">Contraseña</label><div className="aa-password"><input id="contrasena" name="contrasena" type={visible?'text':'password'} autoComplete="new-password" required minLength={6} maxLength={20} value={datos.contrasena} onChange={cambiar} aria-describedby="clave-ayuda"/><button type="button" aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?'Ocultar':'Mostrar'}</button></div><small id="clave-ayuda">Entre 6 y 20 caracteres. Recomendamos al menos 12.</small>
        <label htmlFor="confirmarContrasena">Confirmar contraseña</label><input id="confirmarContrasena" name="confirmarContrasena" type={visible?'text':'password'} autoComplete="new-password" required maxLength={20} value={datos.confirmarContrasena} onChange={cambiar}/>
        <DatosDespachoRegistro datos={datos} cambiar={cambiar} prefijo="registro" ocupado={ocupado}/>
        {error&&<p role="alert" className="aa-form-error">{error}</p>}<button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado?'Creando cuenta…':'Crear mi cuenta'}</button>
      </form></>}<p className="aa-auth-switch">¿Ya tienes una cuenta? <Link to="/login">Iniciar sesión</Link></p></>}
    </section>
  </main><Footer/></div>
}
