import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { contarProductosCarrito } from '../services/carritoService'
import { obtenerSesion, cerrarSesion } from '../services/sesionService'
import LogoAlma from './LogoAlma'
import '../styles/alma.css'

function Icono({ tipo }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {tipo === 'buscar' ? <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></> : tipo === 'cuenta' ? <><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></> : tipo === 'menu' ? <path d="M3 6h18M3 12h18M3 18h18"/> : <><path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>}
  </svg>
}
export default function Navbar() {
  const [sesion, setSesion] = useState(obtenerSesion)
  const [cantidad, setCantidad] = useState(contarProductosCarrito)
  const [abierto, setAbierto] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [consulta, setConsulta] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const cabecera = useRef(null), superior = useRef(null), barra = useRef(null)
  const equipo = ['Administrador', 'Vendedor'].includes(sesion?.tipoUsuario)
  const cerrar = () => setAbierto(false)
  useEffect(() => {
    const actualizar = () => { setSesion(obtenerSesion()); setCantidad(contarProductosCarrito()) }
    const eventos = ['sesionActualizada', 'carritoActualizado', 'storage']
    eventos.forEach(e => window.addEventListener(e, actualizar))
    return () => eventos.forEach(e => window.removeEventListener(e, actualizar))
  }, [])
  useEffect(() => { setConsulta(new URLSearchParams(location.search).get('q') ?? ''); setAbierto(false) }, [location.pathname, location.search])
  useEffect(() => {
    const raiz = document.documentElement
    const medir = () => {
      if (!superior.current || !barra.current || !cabecera.current) return
      cabecera.current.style.setProperty('--aa-top-size', `${Math.ceil(superior.current.getBoundingClientRect().height)}px`)
      if (!abierto) raiz.style.setProperty('--aa-header-height', `${Math.ceil(barra.current.getBoundingClientRect().height)}px`)
    }
    medir()
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    if (superior.current) obs?.observe(superior.current)
    if (barra.current) obs?.observe(barra.current)
    window.addEventListener('resize', medir)
    return () => { obs?.disconnect(); window.removeEventListener('resize', medir); raiz.style.removeProperty('--aa-header-height') }
  }, [abierto])
  function buscar() {
    const q = consulta.trim()
    cerrar(); navigate(q ? `/productos?q=${encodeURIComponent(q)}` : '/productos')
  }
  async function salir() { try { await cerrarSesion(); cerrar(); navigate('/', {replace:true}) } catch(e) { window.alert(e.message || "No se pudo cerrar la sesión. Intenta nuevamente.") } }
  return <header className="aa-header aa-commerce-header" ref={cabecera} onKeyDown={e => {if(e.key==='Escape') cerrar()}}>
    <div ref={superior} className="aa-commerce-upper">
      <div className="aa-commerce-top"><div className="aa-wrap"><span>Preparados florales para animales</span><div><Link to="/informacion-importante">Información importante</Link><Link to="/contacto">Contáctanos</Link></div></div></div>
      <div className="aa-wrap aa-commerce-main">
        <Link className="aa-brand aa-brand--logo aa-commerce-brand" to="/" aria-label="Alma Animal, inicio" onClick={cerrar}>
          <LogoAlma className="aa-commerce-logo" size={94}/><span className="aa-brand-text"><span className="aa-brand-name">alma<span> animal</span></span><span className="aa-brand-tag">Cuidado y naturaleza</span></span>
        </Link>
        <div className="aa-commerce-search" role="search" aria-label="Buscar en la tienda">
          <input type="search" aria-label="Buscar productos" placeholder="¿Qué estás buscando?" value={consulta} onChange={e=>setConsulta(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();buscar()}}}/>
          <button type="button" aria-label="Buscar productos en el catálogo" onClick={buscar}><Icono tipo="buscar"/></button>
        </div>
        <div className="aa-commerce-actions">
          <Link to={sesion?'/mi-cuenta':'/login'} onClick={cerrar}><Icono tipo="cuenta"/><span>{sesion?'Mi cuenta':'Ingresar'}</span></Link>
          <Link to="/carrito" onClick={cerrar} aria-label={`Carrito, ${cantidad} productos`}><span className="aa-commerce-bag"><Icono tipo="bolsa"/><b>{cantidad}</b></span><span>Carrito</span></Link>
        </div>
      </div>
    </div>
    <nav ref={barra} className="aa-commerce-nav" aria-label="Navegación principal">
      <div className="aa-wrap aa-commerce-nav-inner">
        <Link className="aa-commerce-shop" to="/categorias" onClick={cerrar}><Icono tipo="menu"/><span>Nuestros productos</span></Link>
        <button type="button" className="aa-commerce-toggle" aria-expanded={abierto} aria-controls="aa-menu" onClick={()=>setAbierto(v=>!v)}><Icono tipo="menu"/>{abierto?'Cerrar':'Menú'}</button>
        <div id="aa-menu" className={`aa-menu ${abierto?'aa-menu-open':''}`}>
          <NavLink end to="/" onClick={cerrar}>Inicio</NavLink>
          <NavLink to="/productos" onClick={cerrar}>Tienda</NavLink>
          <NavLink to="/ofertas" onClick={cerrar}>Ofertas</NavLink>
          <NavLink to="/nosotros" onClick={cerrar}>Nosotros</NavLink>
          <NavLink to="/blogs" onClick={cerrar}>Información útil</NavLink>
          <NavLink to="/preguntas-frecuentes" onClick={cerrar}>Preguntas frecuentes</NavLink>
          <NavLink to="/informacion-importante" onClick={cerrar}>Información importante</NavLink>
          <NavLink to="/contacto" onClick={cerrar}>Contacto</NavLink>
          {equipo&&<Link to="/admin" onClick={cerrar}>Panel</Link>}
          {sesion?<button type="button" className="aa-link-button" onClick={salir}>Salir</button>:<Link to="/registro" onClick={cerrar}>Crear cuenta</Link>}
        </div>
        <Link className="aa-commerce-mini-account" to={sesion?'/mi-cuenta':'/login'} aria-label={sesion?'Mi cuenta':'Ingresar'} onClick={cerrar}><Icono tipo="cuenta"/></Link>
        <Link className="aa-commerce-mini-cart" to="/carrito" aria-label={`Carrito, ${cantidad} productos`} onClick={cerrar}><Icono tipo="bolsa"/><span>{cantidad}</span></Link>
      </div>
    </nav>
  </header>
}
