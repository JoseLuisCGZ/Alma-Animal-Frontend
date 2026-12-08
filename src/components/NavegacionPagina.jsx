import { useLayoutEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

const rutasAnteriores = new Map([
  ['#preguntas', '/preguntas-frecuentes'],
  ['#informacion-importante', '/informacion-importante'],
  ['#sobre', '/nosotros'],
  ['#contacto', '/contacto'],
  ['#destacados', '/productos?orden=destacados']
])

// Los filtros de tienda cambian la query, no la página: no reiniciar el scroll al filtrar.
export function ScrollAlCambiarPagina() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

// Mantener compatibles los enlaces guardados de la antigua portada.
export function InicioConRedireccion({ children }) {
  const { hash } = useLocation()
  const destino = rutasAnteriores.get(hash)
  return destino ? <Navigate to={destino} replace /> : children
}
