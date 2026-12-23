import { Link } from 'react-router-dom'

export function nombreCorto(sesion) {
  const nombre = typeof sesion?.nombre === 'string' ? sesion.nombre.trim().split(/\s+/).slice(0,2).join(' ') : ''
  return nombre || 'Mi cuenta'
}

export default function MenuCuentaNavbar({ id, sesion, equipo, cerrar, salir, ocupado, error }) {
  return <div id={id} className="aa-nav-account-panel" role="group" aria-label="Opciones de cuenta">
    {sesion ? <>
      <p className="aa-nav-account-greeting">Hola, {nombreCorto(sesion)}</p>
      <Link to="/mi-cuenta" onClick={cerrar}>Mi cuenta</Link>
      {sesion.tipoUsuario==='Cliente' && <Link to="/mi-cuenta?seccion=pedidos" onClick={cerrar}>Mis pedidos</Link>}
      {equipo && <Link to="/admin" onClick={cerrar}>Panel de administración</Link>}
      <button type="button" className="aa-nav-account-logout" onClick={salir} disabled={ocupado}>{ocupado?'Cerrando sesión…':'Cerrar sesión'}</button>
    </> : <>
      <p className="aa-nav-account-greeting">Tu cuenta</p>
      <Link to="/login" onClick={cerrar}>Iniciar sesión</Link>
      <Link to="/registro" onClick={cerrar}>Crear cuenta</Link>
      <Link to="/recuperar-cuenta" onClick={cerrar}>Recuperar cuenta</Link>
    </>}
    {import.meta.env.DEV && !sesion && <Link className="aa-nav-account-guest" to="/pedidos-invitado" onClick={cerrar}>Pedidos de invitado</Link>}
    {error && <p role="alert" className="aa-nav-account-error">{error}</p>}
  </div>
}
