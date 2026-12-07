import { useRef, useState } from 'react'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import { Link, useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { solicitarApi } from '../services/apiService'
import { guardarSesion } from '../services/sesionService'
import { normalizarRun, runValido } from '../utils/validacionesRegistro'

const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
export const googleDisponible = Boolean(import.meta.env.DEV && clientId)
const inicial = { nombre: '', apellidos: '', run: '' }

function GoogleFormulario({ modo, independiente }) {
  const navigate = useNavigate()
  const [credential, setCredential] = useState('')
  const [correoGoogle, setCorreoGoogle] = useState('')
  const [datos, setDatos] = useState(inicial)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const bloqueo = useRef(false)
  const registro = modo === 'registro'
  function cambiar(e) {
    setError('')
    setDatos(d => ({ ...d, [e.target.name]: e.target.value }))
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
      if ([401,403].includes(err.status) && ['Debes iniciar sesión','No tienes permisos para esta acción.','No tienes permisos para esta acción'].includes(err.message)) {
        setError('El servidor no ha habilitado el acceso con Google. No se pudo completar la operación. Comprueba la configuración del backend.')
      } else {
        setError(err.message || 'No se pudo continuar con Google.')
      }
    } finally {
      bloqueo.current = false
      setOcupado(false)
    }
  }
  function recibir(respuesta) {
    if (!respuesta.credential) { setError('Google no entregó una credencial. Inténtalo otra vez.'); return }
    setError('')
    if (registro) {
      // Estos datos solo se usan para rellenar la vista. La identidad se verifica en Spring Boot.
      try {
        const perfil = jwtDecode(respuesta.credential)
        setCorreoGoogle(typeof perfil.email === 'string' ? perfil.email : '')
        setDatos({ nombre: typeof perfil.given_name === 'string' ? perfil.given_name.slice(0,50) : '', apellidos: typeof perfil.family_name === 'string' ? perfil.family_name.slice(0,100) : '', run: '' })
      } catch { setCorreoGoogle(''); setDatos(inicial) }
      setCredential(respuesta.credential)
    } else autenticar('/auth/google', { credential: respuesta.credential })
  }
  function registrar(e) {
    e.preventDefault()
    if (!credential || !runValido(datos.run) || !datos.nombre.trim() || !datos.apellidos.trim()) {
      setError('Completa tus nombres, apellidos y un RUN válido.'); return
    }
    autenticar('/auth/google/registro', {
      credential, nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(),
      run: normalizarRun(datos.run), telefono: '', fechaNacimiento: null, region: '', comuna: '', direccion: ''
    })
  }
  return <section className={`aa-google-access${independiente ? ' aa-google-independent' : ''}`} aria-label="Acceso con Google">
    {!credential && <p>{registro ? (independiente ? 'Elige tu cuenta de Google para empezar. Después completa tus datos de cliente.' : 'O crea una cuenta utilizando Google.') : 'O ingresa con una cuenta registrada mediante Google.'}</p>}
    {!credential && !ocupado && <div className="aa-google-button"><GoogleLogin
      onSuccess={recibir} onError={() => setError('No se pudo acceder a Google. Comprueba tu navegador o intenta nuevamente.')}
      text={registro ? 'signup_with' : 'signin_with'} locale="es" theme="outline" size="large" useOneTap={false}
    /></div>}
    {registro && credential && <form className="aa-form" onSubmit={registrar}>
      <div className="aa-google-profile"><strong>Completa tu perfil</strong>{correoGoogle && <small>{correoGoogle}</small>}<p>Comprueba tu nombre y apellidos e introduce tu RUN. No necesitas crear una contraseña.</p></div>
      <label htmlFor="google-nombre">Nombre</label><input id="google-nombre" name="nombre" value={datos.nombre} onChange={cambiar} autoComplete="given-name" maxLength={50} required disabled={ocupado}/>
      <label htmlFor="google-apellidos">Apellidos</label><input id="google-apellidos" name="apellidos" value={datos.apellidos} onChange={cambiar} autoComplete="family-name" maxLength={100} required disabled={ocupado}/>
      <label htmlFor="google-run">RUN / RUT</label><input id="google-run" name="run" placeholder="12345678-5" value={datos.run} onChange={cambiar} maxLength={12} required disabled={ocupado}/>
      <button type="submit" className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado ? 'Creando cuenta…' : 'Crear cuenta con Google'}</button>
      <button type="button" className="aa-btn aa-btn-outline" disabled={ocupado} onClick={() => {setCredential('');setCorreoGoogle('');setError('');setDatos(inicial)}}>Elegir otra cuenta de Google</button>
    </form>}
    {ocupado && !registro && <p role="status">Verificando identidad…</p>}
    {error && <div role="alert" className="aa-form-error">{error}{registro && <p className="aa-google-error-help">Si ya tienes una cuenta, <Link to="/login">inicia sesión</Link>. Si la credencial expiró, vuelve a elegir tu cuenta de Google.</p>}</div>}
  </section>
}

export default function AccesoGoogle({ modo, independiente = false }) {
  // Sin configuración o fuera del entorno de desarrollo, no se muestra el acceso.
  if (!googleDisponible) return null
  return <GoogleOAuthProvider clientId={clientId}><GoogleFormulario modo={modo} independiente={independiente}/></GoogleOAuthProvider>
}
