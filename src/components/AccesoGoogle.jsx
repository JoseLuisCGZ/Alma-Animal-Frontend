import { useRef, useState } from 'react'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { solicitarApi } from '../services/apiService'
import { guardarSesion } from '../services/sesionService'
import { normalizarRun, runValido } from '../utils/validacionesRegistro'

import DatosDespachoRegistro from './DatosDespachoRegistro'
import { despachoInicial, despachoRegistroValido } from '../utils/datosDespacho'

const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
export const googleDisponible = Boolean(import.meta.env.DEV && clientId)
const inicial = { nombre: '', apellidos: '', run: '', ...despachoInicial }

function GoogleFormulario({ modo, independiente }) {
  const navigate = useNavigate()
  const [credential, setCredential] = useState('')
  const [correoGoogle, setCorreoGoogle] = useState('')
  const [paso, setPaso] = useState('elegir')
  const [contrasena, setContrasena] = useState('')
  const [datos, setDatos] = useState(inicial)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const bloqueo = useRef(false)
  const registro = modo === 'registro'
  function cambiar(e) {
    setError('')
    setDatos(d => ({ ...d, [e.target.name]: e.target.value, ...(e.target.name==='region'?{comuna:''}:{}) }))
  }
  async function autenticar(ruta, body) {
    if (bloqueo.current) return
    bloqueo.current = true
    setOcupado(true)
    setError('')
    try {
      const { usuario, token } = await solicitarApi(ruta, { method: 'POST', body })
      if (usuario?.tipoUsuario !== 'Cliente') throw new Error('Google solo está disponible para clientes.')
      guardarSesion(usuario, token)
      navigate('/mi-cuenta', { replace: true })
    } catch (err) {
      if (ruta === '/auth/google' && err.status === 409 && err.message === 'Confirma tu contraseña de Alma Animal para vincular Google.') {
        setPaso('vincular')
      } else if (ruta === '/auth/google' && err.status === 404 && err.message === 'No existe una cuenta con este correo. Completa tu registro.') {
        setPaso('registro')
      } else if ([401,403].includes(err.status) && ['Debes iniciar sesión','No tienes permisos para esta acción.','No tienes permisos para esta acción'].includes(err.message)) {
        setError('El servidor no ha habilitado el acceso con Google. No se pudo completar la operación. Comprueba la configuración del backend.')
      } else {
        setError(err.message || 'No se pudo continuar con Google.')
      }
    } finally {
      bloqueo.current = false
      setContrasena('')
      setOcupado(false)
    }
  }
  function recibir(respuesta) {
    if (!respuesta.credential) { setError('Google no entregó una credencial. Inténtalo otra vez.'); return }
    setError('')
    try {
      const perfil = jwtDecode(respuesta.credential)
      setCorreoGoogle(typeof perfil.email === 'string' ? perfil.email : '')
      setDatos({ nombre: typeof perfil.given_name === 'string' ? perfil.given_name.slice(0,50) : '', apellidos: typeof perfil.family_name === 'string' ? perfil.family_name.slice(0,100) : '', run: '', ...despachoInicial })
    } catch { setCorreoGoogle(''); setDatos(inicial) }
    setCredential(respuesta.credential)
    autenticar('/auth/google', { credential: respuesta.credential })
  }
  function reiniciar() { setCredential(''); setCorreoGoogle(''); setError(''); setDatos(inicial); setPaso('elegir'); setContrasena('') }
  function vincular(e) {
    e.preventDefault()
    if (!credential || !contrasena) return
    autenticar('/auth/google', { credential, contrasena })
  }
  function registrar(e) {
    e.preventDefault()
    if (!credential || !runValido(datos.run) || !datos.nombre.trim() || !datos.apellidos.trim()) {
      setError('Completa tus nombres, apellidos y un RUN válido.'); return
    }
    if (!despachoRegistroValido(datos)) { setError('Completa región, comuna y dirección.'); return }
    autenticar('/auth/google/registro', {
      credential, nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(),
      run: normalizarRun(datos.run), telefono: datos.telefono.trim(), fechaNacimiento: datos.fechaNacimiento || null, region: datos.region, comuna: datos.comuna, direccion: datos.direccion.trim()
    })
  }
  return <section className={`aa-google-access${independiente ? ' aa-google-independent' : ''}`} aria-label="Acceso con Google">
    {!credential && <p>{registro ? (independiente ? 'Elige tu cuenta de Google para empezar. Después completa tus datos de cliente.' : 'O crea una cuenta utilizando Google.') : 'O ingresa con una cuenta registrada mediante Google.'}</p>}
    {!credential && !ocupado && <div className="aa-google-button"><GoogleLogin
      onSuccess={recibir} onError={() => setError('No se pudo acceder a Google. Comprueba tu navegador o intenta nuevamente.')}
      text={registro ? 'signup_with' : 'signin_with'} locale="es" theme="outline" size="large" useOneTap={false}
    /></div>}
    {paso === 'registro' && credential && <form className="aa-form" onSubmit={registrar}>
      <div className="aa-google-profile"><strong>Completa tu perfil</strong>{correoGoogle && <small>{correoGoogle}</small>}<p>Comprueba tu nombre y apellidos e introduce tu RUN. No necesitas crear una contraseña.</p></div>
      <label htmlFor="google-nombre">Nombre</label><input id="google-nombre" name="nombre" value={datos.nombre} onChange={cambiar} autoComplete="given-name" maxLength={50} required disabled={ocupado}/>
      <label htmlFor="google-apellidos">Apellidos</label><input id="google-apellidos" name="apellidos" value={datos.apellidos} onChange={cambiar} autoComplete="family-name" maxLength={100} required disabled={ocupado}/>
      <label htmlFor="google-run">RUN / RUT</label><input id="google-run" name="run" placeholder="12345678-5" value={datos.run} onChange={cambiar} maxLength={12} required disabled={ocupado}/>
      <DatosDespachoRegistro datos={datos} cambiar={cambiar} prefijo="google" ocupado={ocupado}/>
      <button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado ? 'Creando cuenta…' : 'Crear cuenta con Google'}</button>
      <button type="button" className="aa-btn aa-btn-outline" disabled={ocupado} onClick={reiniciar}>Elegir otra cuenta de Google</button>
    </form>}
    {paso === 'vincular' && credential && <form className="aa-form" onSubmit={vincular}>
      <div className="aa-google-profile"><strong>Vincula tu cuenta existente</strong>{correoGoogle && <small>{correoGoogle}</small>}<p>Para conservar tus pedidos y datos, confirma la contraseña que utilizas en Alma Animal (no la de Google). Solo se requiere una vez.</p></div>
      <label htmlFor="google-clave-local">Contraseña de Alma Animal</label><input id="google-clave-local" type="password" autoComplete="current-password" value={contrasena} onChange={e=>setContrasena(e.target.value)} required maxLength={72} disabled={ocupado}/>
      <button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado || !contrasena}>{ocupado?'Vinculando…':'Vincular e iniciar sesión'}</button>
      <button type="button" className="aa-btn aa-btn-outline" disabled={ocupado} onClick={reiniciar}>Elegir otra cuenta</button>
    </form>}
    {ocupado && paso === 'elegir' && <p role="status">Verificando identidad…</p>}
    {credential && paso === 'elegir' && !ocupado && <button type="button" className="aa-btn aa-btn-outline" onClick={reiniciar}>Volver a elegir cuenta de Google</button>}
    {error && <div role="alert" className="aa-form-error">{error}{registro && <p className="aa-google-error-help">Si la credencial expiró, vuelve a elegir tu cuenta de Google.</p>}</div>}
  </section>
}

export default function AccesoGoogle({ modo, independiente = false }) {
  // Sin configuración o fuera del entorno de desarrollo, no se muestra el acceso.
  if (!googleDisponible) return null
  return <GoogleOAuthProvider clientId={clientId}><GoogleFormulario modo={modo} independiente={independiente}/></GoogleOAuthProvider>
}
