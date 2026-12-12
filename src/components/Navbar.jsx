import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { contarProductosCarrito } from '../services/carritoService'
import { obtenerSesion, cerrarSesion } from '../services/sesionService'
import LogoAlma from './LogoAlma'
import '../styles/alma.css'

function Navbar() {
  const [sesion, setSesion] = useState(obtenerSesion)
  const [cantidad, setCantidad] = useState(contarProductosCarrito)
  const [abierto, setAbierto] = useState(false)
  const cabeceraRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const actualizar = () => {
      setSesion(obtenerSesion())
      setCantidad(contarProductosCarrito())
    }
    const eventos = ['sesionActualizada', 'carritoActualizado', 'storage']
    eventos.forEach(e => window.addEventListener(e, actualizar))
    return () => eventos.forEach(e => window.removeEventListener(e, actualizar))
  }, [])

  // Compensa la altura real de la cabecera fija en los enlaces internos.
  useEffect(() => {
    const cabecera = cabeceraRef.current
    if (!cabecera) return
    const raiz = document.documentElement
    const actualizarAltura = () => {
      if (!abierto) raiz.style.setProperty('--aa-header-height', `${Math.ceil(cabecera.getBoundingClientRect().height)}px`)
    }
    actualizarAltura()
    const observador = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(actualizarAltura) : null
    observador?.observe(cabecera)
    window.addEventListener('resize', actualizarAltura)
    return () => {
      observador?.disconnect()
      window.removeEventListener('resize', actualizarAltura)
    }
  }, [abierto])
  useEffect(() => () => document.documentElement.style.removeProperty('--aa-header-height'), [])

  const cerrar = () => setAbierto(false)
  const equipo = ['Administrador', 'Vendedor'].includes(sesion?.tipoUsuario)

  function salir() {
    cerrarSesion()
    cerrar()
    navigate('/', { replace: true })
  }

  return (
    <header className="aa-header" ref={cabeceraRef}>
      <div className="aa-topline">Preparados florales para animales</div>
      <nav className="aa-nav aa-wrap" aria-label="Navegación principal" onKeyDown={e => { if (e.key === 'Escape') cerrar() }}>
        <Link className="aa-brand aa-brand--logo" to="/" onClick={cerrar}>
          <LogoAlma className="aa-logo-nav" size={64} />
          <span className="aa-brand-text">
            <span className="aa-brand-name">alma<span> animal</span></span>
            <span className="aa-brand-tag">Cuidado y naturaleza</span>
          </span>
        </Link>
        <button type="button" className="aa-menu-toggle" aria-expanded={abierto} aria-controls="aa-menu" onClick={() => setAbierto(v => !v)}>{abierto ? 'Cerrar' : 'Menú'}</button>
        <div id="aa-menu" className={`aa-menu ${abierto ? 'aa-menu-open' : ''}`}>
          <NavLink end to="/" onClick={cerrar}>Inicio</NavLink>
          <NavLink to="/productos" onClick={cerrar} className={({isActive}) => `aa-nav-shop${isActive ? ' active' : ''}`}>Tienda</NavLink>
          <NavLink to="/ofertas" onClick={cerrar}>Ofertas</NavLink>
          <NavLink to="/nosotros" onClick={cerrar}>Sobre Alma Animal</NavLink>
          <NavLink to="/preguntas-frecuentes" onClick={cerrar}>Preguntas frecuentes</NavLink>
          <NavLink to="/informacion-importante" onClick={cerrar}>Información importante</NavLink>
          <NavLink to="/blogs" onClick={cerrar}>Información útil</NavLink>
          <NavLink to="/contacto" onClick={cerrar}>Contacto</NavLink>
          <div className="aa-mobile-account">
            {equipo && <Link to="/admin" onClick={cerrar}>Panel administrativo</Link>}
            {sesion ? <button type="button" className="aa-link-button" onClick={salir}>Cerrar sesión</button> : <Link to="/registro" onClick={cerrar}>Crear cuenta</Link>}
          </div>
        </div>
        <div className="aa-account">
          <Link to={sesion ? '/mi-cuenta' : '/login'} onClick={cerrar} className="aa-account-link">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>
            <span>{sesion ? 'Mi cuenta' : 'Ingresar'}</span>
          </Link>
          <Link to="/carrito" onClick={cerrar} className="aa-account-link" aria-label={`Carrito, ${cantidad} productos`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>
            <span>Carrito <span className="aa-count">{cantidad}</span></span>
          </Link>
          <div className="aa-desktop-account">
            {equipo && <Link to="/admin" onClick={cerrar}>Panel</Link>}
            {sesion ? <button className="aa-link-button" type="button" onClick={salir}>Salir</button> : <Link className="aa-register-link" to="/registro" onClick={cerrar}>Crear cuenta</Link>}
          </div>
        </div>
      </nav>
    </header>
  )
}
export default Navbar
