import { productoIdCarrito, claveVariante, nombreConVariante, seleccionVariante, productoConVariantes } from '../utils/variantesCarrito'
const CARRITO_KEY = 'almaAnimal_carrito'
export const CANTIDAD_MAXIMA = 20
export function obtenerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CARRITO_KEY))
    if (!Array.isArray(datos)) return []
    return datos.filter(p => p && typeof p.id === 'string' && p.id && Number.isSafeInteger(p.cantidad) && p.cantidad > 0 && p.cantidad <= CANTIDAD_MAXIMA && Number.isFinite(Number(p.precio)) && Number(p.precio) >= 0 && (p.productoId==null||(typeof p.productoId==='string'&&p.productoId&&typeof p.varianteColor==='string'&&typeof p.varianteTalla==='string'&&(p.varianteColor||p.varianteTalla)&&p.id===claveVariante(p.productoId,p.varianteColor,p.varianteTalla))))
  } catch { return [] }
}
export function guardarCarrito(carrito) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito))
  window.dispatchEvent(new Event('carritoActualizado'))
  return carrito
}
const stockSeguro = stock => Math.min(CANTIDAD_MAXIMA, Math.max(0, Math.floor(Number(stock) || 0)))
export function agregarAlCarrito(producto, seleccion=null) {
  const carrito = obtenerCarrito()
  const variante = seleccionVariante(producto,seleccion)
  if (producto.activo === false || (productoConVariantes(producto) && !variante) || (!productoConVariantes(producto)&&seleccion)) return carrito
  const id = variante ? claveVariante(String(producto.id),variante.color,variante.talla) : String(producto.id)
  const limite = stockSeguro(variante ? variante.stock : producto.stock)
  const existente = carrito.find(p => p.id === id)
  if ((existente?.cantidad ?? 0) >= limite) return carrito
  const item = { id, nombre: variante?nombreConVariante(producto.nombre,variante.color,variante.talla):producto.nombre, precio: Number(producto.precio), imagen: producto.imagen, cantidad: (existente?.cantidad ?? 0) + 1, ...(variante?{productoId:String(producto.id),varianteColor:variante.color,varianteTalla:variante.talla}:{}) }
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

export function verificarCarrito(carrito, productos) {
  const mapa = new Map(productos.map(p => [p.id,p]))
  // El límite del backend se aplica al producto, sumando sus variantes.
  const cantidades=new Map()
  for(const item of carrito){const id=productoIdCarrito(item);cantidades.set(id,(cantidades.get(id)??0)+item.cantidad)}
  const unidades=carrito.reduce((a,i)=>a+i.cantidad,0)
  return carrito.map(item => {
    const id=productoIdCarrito(item), p = mapa.get(id)
    const variante=item.productoId!=null?seleccionVariante(p,{color:item.varianteColor,talla:item.varianteTalla}):null
    const compatible=p&&(productoConVariantes(p)?Boolean(variante):item.productoId==null)
    const stock = compatible && p.activo !== false ? stockSeguro(variante ? variante.stock : p.stock) : 0
    const nombre=p?nombreConVariante(p.nombre,item.varianteColor,item.varianteTalla):item.nombre
    return {...item, nombre, precio:p?.precio ?? Number(item.precio), imagen:p?.imagen ?? item.imagen, stock, disponible:stock>0 && item.cantidad<=stock && cantidades.get(id)<=50 && unidades<=100 && carrito.length<=100, precioCambio:!!p && Number(item.precio)!==Number(p.precio)}
  })
}
