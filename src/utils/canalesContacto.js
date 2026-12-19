export const correoComercial = 'paula.almaanimal@gmail.com'
export const mensajeWhatsApp = 'Hola, Alma Animal. Me gustaría consultar sobre sus productos.'

export function crearEnlaceWhatsApp(numero) {
  const valor = String(numero ?? '').trim()
  if (!/^569\d{8}$/.test(valor)) return null
  return `https://wa.me/${valor}?text=${encodeURIComponent(mensajeWhatsApp)}`
}

export function ocultarWhatsApp(pathname) {
  const rutas = ['/admin', '/checkout', '/pago', '/compra-exitosa', '/compra-fallida', '/contacto']
  return rutas.some(ruta => pathname === ruta || pathname.startsWith(`${ruta}/`))
}
