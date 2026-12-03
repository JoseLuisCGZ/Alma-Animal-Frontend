const CARRITO_KEY = 'almaAnimal_carrito'
export const CANTIDAD_MAXIMA = 20
export function obtenerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CARRITO_KEY))
    if (!Array.isArray(datos)) return []
    return datos.filter(p => p && typeof p.id === 'string' && p.id && Number.isSafeInteger(p.cantidad) && p.cantidad > 0 && p.cantidad <= CANTIDAD_MAXIMA && Number.isFinite(Number(p.precio)) && Number(p.precio) >= 0)
  } catch { return [] }
}
export function guardarCarrito(carrito) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito))
  window.dispatchEvent(new Event('carritoActualizado'))
  return carrito
}
export function agregarAlCarrito(producto) {
  const carrito = obtenerCarrito()
  const limite = Math.min(CANTIDAD_MAXIMA, Math.max(0, Math.floor(Number(producto.stock) || 0)))
  const existente = carrito.find(p => p.id === producto.id)
  if (producto.activo === false || (existente?.cantidad ?? 0) >= limite) return carrito
  const item = { id: String(producto.id), nombre: producto.nombre, precio: Number(producto.precio), imagen: producto.imagen, cantidad: (existente?.cantidad ?? 0) + 1 }
  return guardarCarrito(existente ? carrito.map(p => p.id === item.id ? item : p) : [...carrito, item])
}
export function actualizarCantidad(id, nuevaCantidad, stock = CANTIDAD_MAXIMA) {
  const carrito = obtenerCarrito()
  const limite = Math.min(CANTIDAD_MAXIMA, Math.floor(Number(stock)))
  if (!Number.isFinite(limite) || limite < 1) return carrito
  const cantidad = Math.min(limite, Math.max(1, Math.trunc(Number(nuevaCantidad) || 1)))
  return guardarCarrito(carrito.map(p => p.id === id ? {...p, cantidad} : p))
}
export function eliminarDelCarrito(id) { return guardarCarrito(obtenerCarrito().filter(p => p.id !== id)) }
export function calcularSubtotal(carrito) { return carrito.reduce((s,p) => s + Number(p.precio)*p.cantidad, 0) }
export function contarProductosCarrito() { return obtenerCarrito().reduce((s,p) => s+p.cantidad, 0) }
export function formatearCLP(valor) { return new Intl.NumberFormat('es-CL', {style:'currency',currency:'CLP',maximumFractionDigits:0}).format(Number(valor)) }
export function vaciarCarrito() { return guardarCarrito([]) }
// Conserva la cantidad solicitada; no elimina ni reduce productos sin permiso.
export function verificarCarrito(carrito, productos) {
  const mapa = new Map(productos.map(p => [p.id,p]))
  return carrito.map(item => {
    const p = mapa.get(item.id)
    const stock = p && p.activo !== false ? Math.min(CANTIDAD_MAXIMA,Math.max(0,Math.floor(Number(p.stock)||0))) : 0
    return {...item, nombre:p?.nombre ?? item.nombre, precio:p?.precio ?? Number(item.precio), imagen:p?.imagen ?? item.imagen, stock, disponible:stock>0 && item.cantidad<=stock, precioCambio:!!p && Number(item.precio)!==Number(p.precio)}
  })
}
