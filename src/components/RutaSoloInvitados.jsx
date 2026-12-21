import { Navigate } from 'react-router-dom'
import { obtenerSesion, suscribirSesion } from '../services/sesionService'
import { useSyncExternalStore } from 'react'

function RutaSoloInvitados({ children }) {
  const sesion = useSyncExternalStore(suscribirSesion, obtenerSesion)

  if (!sesion) {
    return children
  }

  const esEquipo = [
    'Administrador',
    'Vendedor'
  ].includes(sesion.tipoUsuario)

  return (
    <Navigate
      to={esEquipo ? '/admin' : '/mi-cuenta'}
      replace
    />
  )
}

export default RutaSoloInvitados