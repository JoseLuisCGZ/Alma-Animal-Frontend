import { Navigate } from 'react-router-dom'
import { useSyncExternalStore } from 'react'

import {
  obtenerSesion, suscribirSesion
} from '../services/sesionService'

function RutaProtegida({
  children,
  rolesPermitidos
}) {

  const sesion = useSyncExternalStore(suscribirSesion, obtenerSesion)

  if (!sesion) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  if (
    rolesPermitidos &&
    !rolesPermitidos.includes(
      sesion.tipoUsuario
    )
  ) {
    return (
      <Navigate
        to="/"
        replace
      />
    )
  }

  return children
}

export default RutaProtegida