import { Link, useLocation, useNavigate } from 'react-router-dom'
import { obtenerSesion, cerrarSesion } from '../services/sesionService'
import LogoAlma from './LogoAlma'
import '../styles/alma.css'
import '../styles/alma-admin.css'

export default function AdminSidebar() {
  const sesion = obtenerSesion()
  const admin = sesion?.tipoUsuario === 'Administrador'
  const location = useLocation()
  const navigate = useNavigate()
  const links = [['Resumen','/admin'], ['Productos e inventario','/admin/productos'], ['Pedidos','/admin/boletas'], ['Cupones','/admin?seccion=cupones'], ...(admin ? [['Categorías','/admin/categorias'], ['Despachos','/admin?seccion=despachos'], ['Usuarios','/admin/usuarios']] : [])]
  const actual = location.pathname + location.search
  return <aside className="aa-admin-sidebar"><Link to="/admin" className="aa-brand aa-brand--logo aa-admin-brand">
    <LogoAlma className="aa-logo-admin" size={80} />
    <span className="aa-brand-text"><span className="aa-brand-name">alma<span> animal</span></span><small>Administración</small></span>
  </Link><div className="aa-admin-identity"><strong>{sesion?.nombre}</strong><small>{sesion?.tipoUsuario}</small></div><nav aria-label="Menú administrativo">{links.map(([nombre,url]) => {const active = url === '/admin' || url.includes('?') ? actual === url : location.pathname.startsWith(url);return <Link key={url} to={url} aria-current={active?'page':undefined} className={active?'active':''}>{nombre}</Link>})}</nav><div className="aa-admin-bottom"><Link to="/">Volver a la tienda</Link><Link to="/mi-cuenta">Mi cuenta</Link><button type="button" onClick={async()=>{try{await cerrarSesion();navigate('/',{replace:true})}catch(e){window.alert(e.message||'No se pudo cerrar la sesión.')}}}>Cerrar sesión</button></div></aside>
}
