import { useState } from 'react'

// Una sola imagen oficial para todas las vistas. El texto adyacente
// conserva el nombre de la marca incluso si falta el archivo.
export default function LogoAlma({ className = '', size = 64, lazy = false }) {
  const [fallida, setFallida] = useState(false)
  if (fallida) return null
  return (
    <img
      className={`aa-logo ${className}`.trim()}
      src="/images/alma-animal/logo-alma-animal.png"
      alt=""
      width={size}
      height={size}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFallida(true)}
    />
  )
}
