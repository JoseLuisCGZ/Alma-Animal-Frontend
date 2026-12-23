import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { contarProductosCarrito } from '../services/carritoService'
import { obtenerSesion, cerrarSesion } from '../services/sesionService'
import LogoAlma from './LogoAlma'
import '../styles/alma.css'
import MenuCuentaNavbar, { nombreCorto } from './MenuCuentaNavbar'
import '../styles/alma-navbar-cuenta.css'
import CarritoLateral from './CarritoLateral'
import '../styles/alma-navbar-dinamico.css'

function Icono({ tipo }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {tipo === 'buscar' ? <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></> : tipo === 'cuenta' ? <><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></> : tipo === 'menu' ? <path d="M3 6h18M3 12h18M3 18h18"/> : tipo === 'cerrar' ? <path d="m6 6 12 12M18 6 6 18"/> : <><path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>}
  </svg>
}
export default function Navbar() {
  const [sesion, setSesion] = useState(obtenerSesion)
  const [cantidad, setCantidad] = useState(contarProductosCarrito)
  const [abierto, setAbierto] = useState(false)
  const [cuentaAbierta, setCuentaAbierta] = useState(null)
  const [compacto, setCompacto] = useState(false)
  const accesoCompacto = compacto
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 850px)')
    const actualizar = () => { if (!media.matches) setAbierto(false) }
    media.addEventListener('change', actualizar)
    return () => media.removeEventListener('change', actualizar)
  }, [])
  const [carritoAbierto, setCarritoAbierto] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const [errorCuenta, setErrorCuenta] = useState('')
  const cuentaSuperior = useRef(null), cuentaBarra = useRef(null), bloqueoSalida = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [consulta, setConsulta] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const cabecera = useRef(null), superior = useRef(null), barra = useRef(null)
  const botonMenu = useRef(null), panelMenu = useRef(null)
  const equipo = ['Administrador', 'Vendedor'].includes(sesion?.tipoUsuario)
  const cerrar = () => { setAbierto(false); setCuentaAbierta(null); setErrorCuenta('') }
  function abrirCarrito() { cerrar(); setCarritoAbierto(true) }
  function abrirCuenta(lugar) {
    setAbierto(false); setErrorCuenta(''); setCuentaAbierta(v => v===lugar ? null : lugar)
  }
  useEffect(() => {
    if (!cuentaAbierta) return
    const fuera = e => {
      if (!cuentaSuperior.current?.contains(e.target) && !cuentaBarra.current?.contains(e.target)) setCuentaAbierta(null)
    }
    document.addEventListener('pointerdown', fuera)
    return () => document.removeEventListener('pointerdown', fuera)
  }, [cuentaAbierta])
  useEffect(() => {
    if (!abierto) return
    const fuera = e => {
      if (!botonMenu.current?.contains(e.target) && !panelMenu.current?.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('pointerdown', fuera)
    return () => document.removeEventListener('pointerdown', fuera)
  }, [abierto])
  useEffect(() => { setCuentaAbierta(null); setErrorCuenta('') }, [sesion?.id])
  function escapar(e) {
    if (e.key!=='Escape') return
    if (cuentaAbierta) {
      const contenedor = cuentaAbierta==='superior' ? cuentaSuperior : cuentaBarra
      contenedor.current?.querySelector('button')?.focus({preventScroll:true})
    } else if (abierto) {
      botonMenu.current?.focus({preventScroll:true})
    }
    cerrar()
  }
  useEffect(() => {
    const actualizar = () => { setSesion(obtenerSesion()); setCantidad(contarProductosCarrito()) }
    const eventos = ['sesionActualizada', 'carritoActualizado', 'storage']
    eventos.forEach(e => window.addEventListener(e, actualizar))
    return () => eventos.forEach(e => window.removeEventListener(e, actualizar))
  }, [])
  useEffect(() => { setConsulta(new URLSearchParams(location.search).get('q') ?? ''); setAbierto(false); setCuentaAbierta(null); setErrorCuenta(''); setCarritoAbierto(false) }, [location.pathname, location.search])
  useEffect(() => {
    const el = superior.current
    if (!el) return
    const medir = () => setCompacto(el.getBoundingClientRect().bottom <= 1)
    medir()
    const obs = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(medir, {threshold:0}) : null
    obs?.observe(el)
    window.addEventListener('scroll', medir, {passive:true})
    window.addEventListener('resize', medir)
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    resize?.observe(el)
    return () => { obs?.disconnect(); resize?.disconnect(); window.removeEventListener('scroll', medir); window.removeEventListener('resize', medir) }
  }, [])
  useEffect(() => { setCuentaAbierta(v => v && v !== (accesoCompacto?'barra':'superior') ? null : v) }, [accesoCompacto])
  useEffect(() => {
    const raiz = document.documentElement
    const medir = () => {
      if (!superior.current || !barra.current || !cabecera.current) return
      cabecera.current.style.setProperty('--aa-top-size', `${Math.ceil(superior.current.getBoundingClientRect().height)}px`)
      raiz.style.setProperty('--aa-header-height', `${Math.ceil(barra.current.getBoundingClientRect().height)}px`)
    }
    medir()
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    if (superior.current) obs?.observe(superior.current)
    if (barra.current) obs?.observe(barra.current)
    window.addEventListener('resize', medir)
    return () => { obs?.disconnect(); window.removeEventListener('resize', medir); raiz.style.removeProperty('--aa-header-height') }
  }, [])
  function buscar() {
    const q = consulta.trim()
    cerrar(); navigate(q ? `/productos?q=${encodeURIComponent(q)}` : '/productos')
  }
  async function salir() {
    if (bloqueoSalida.current) return
    bloqueoSalida.current=true; setSaliendo(true); setErrorCuenta('')
    try { await cerrarSesion(); cerrar(); navigate('/', {replace:true}) }
    catch(e) { setErrorCuenta(e.message || 'No se pudo cerrar la sesión. Intenta nuevamente.') }
    finally { bloqueoSalida.current=false; setSaliendo(false) }
  }
  function accesoCuenta(lugar, mini=false) {
    const id = `aa-cuenta-${lugar}`
    const abiertoCuenta = cuentaAbierta===lugar
    return <div className="aa-nav-account" ref={mini?cuentaBarra:cuentaSuperior}>
      <button type="button" className={`aa-nav-account-trigger${mini?' aa-commerce-mini-account':''}`} aria-label={sesion?`Opciones de cuenta de ${nombreCorto(sesion)}`:'Opciones de cuenta'} aria-expanded={abiertoCuenta} aria-controls={abiertoCuenta?id:undefined} onClick={()=>abrirCuenta(lugar)}>
        <Icono tipo="cuenta"/>{(!mini||sesion)&&<span>{sesion?nombreCorto(sesion):'Ingresar'}</span>}
      </button>
      {abiertoCuenta&&<MenuCuentaNavbar id={id} sesion={sesion} equipo={equipo} cerrar={cerrar} salir={salir} ocupado={saliendo} error={errorCuenta}/>}
    </div>
  }
  return <><header className="aa-header aa-commerce-header" ref={cabecera} onKeyDown={escapar}>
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
        <div className="aa-commerce-actions" data-visible={!accesoCompacto} inert={accesoCompacto} aria-hidden={accesoCompacto?true:undefined}>
          {accesoCuenta('superior')}
          <button type="button" className="aa-cart-trigger" aria-haspopup="dialog" aria-label={`Carrito, ${cantidad} productos`} onClick={abrirCarrito}><span className="aa-commerce-bag"><Icono tipo="bolsa"/><b>{cantidad}</b></span><span>Carrito</span></button>
        </div>
      </div>
    </div>
    <nav ref={barra} className="aa-commerce-nav" aria-label="Navegación principal">
      <div className="aa-wrap aa-commerce-nav-inner">
        <button ref={botonMenu} type="button" className="aa-commerce-toggle" aria-label={abierto?'Cerrar menú':'Abrir menú'} aria-expanded={abierto} aria-controls="aa-menu" onClick={()=>{setCuentaAbierta(null);setAbierto(v=>!v)}}><Icono tipo={abierto?'cerrar':'menu'}/><span>Menú</span></button>
        <NavLink end className="aa-commerce-home-link" to="/" onClick={cerrar}>Inicio</NavLink>
        <NavLink className="aa-mobile-shop" to="/productos" onClick={cerrar}>Tienda</NavLink>
        <div ref={panelMenu} id="aa-menu" className={`aa-menu ${abierto?'aa-menu-open':''}`}>
          <span className="aa-mobile-menu-title" aria-hidden="true">Explorar Alma Animal</span>
          <NavLink className="aa-desktop-shop" to="/productos" onClick={cerrar}>Tienda</NavLink>
          <NavLink to="/nosotros" onClick={cerrar}>Nosotros</NavLink>
          <NavLink to="/blogs" onClick={cerrar}>Información útil</NavLink>
          <NavLink to="/preguntas-frecuentes" onClick={cerrar}>Preguntas frecuentes</NavLink>
          <NavLink to="/informacion-importante" onClick={cerrar}>Información importante</NavLink>
          <NavLink to="/contacto" onClick={cerrar}>Contacto</NavLink>
        </div>
        <div className="aa-nav-compact-access" data-visible={accesoCompacto} inert={!accesoCompacto} aria-hidden={!accesoCompacto?true:undefined}>
          {accesoCuenta('barra',true)}
          <button type="button" className="aa-cart-trigger aa-commerce-mini-cart" aria-haspopup="dialog" aria-label={`Carrito, ${cantidad} productos`} onClick={abrirCarrito}><Icono tipo="bolsa"/><span>{cantidad}</span></button>
        </div>
      </div>
    </nav>
  </header>{carritoAbierto&&<CarritoLateral cerrar={()=>setCarritoAbierto(false)}/>}</>
}
