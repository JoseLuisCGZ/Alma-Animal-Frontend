// La clave de línea no es el identificador del producto en la API.
export const productoIdCarrito = item => item.productoId ?? item.id
export const claveVariante = (id, color, talla) => JSON.stringify([id, color ?? '', talla ?? ''])
export const etiquetaVarianteCompra = (color,talla) => [color,talla].filter(Boolean).join(' · ')
export function nombreConVariante(nombre,color,talla) {
  const etiqueta=etiquetaVarianteCompra(color,talla)
  return etiqueta ? `${nombre} (${etiqueta})` : nombre
}
export function nombreDetallePedido(d) { return nombreConVariante(d.productoNombre,d.varianteColor,d.varianteTalla) }
export function seleccionVariante(producto, seleccion) {
  const c=producto?.variantesBorrador
  if (!c?.usaColores && !c?.usaTallas) return null
  if (!seleccion) return null
  const color=seleccion.color??'', talla=seleccion.talla??''
  if (typeof color!=='string'||typeof talla!=='string'||Boolean(color)!==Boolean(c.usaColores)||Boolean(talla)!==Boolean(c.usaTallas)) return null
  return (c.items??[]).find(i=>i.activo===true&&i.color===color&&i.talla===talla)??null
}
export const productoConVariantes = p => Boolean(p?.variantesBorrador?.usaColores||p?.variantesBorrador?.usaTallas)
export async function idVarianteCompra(color='', talla='') {
  // Mismo formato delimitado por longitud UTF-16 que InventarioVariantes.id en Java.
  const bytes=new TextEncoder().encode(`${color.length}:${color}${talla.length}:${talla}`)
  const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
}
export function itemsPedido(productos) {
  return Promise.all(productos.map(async p=>{
    const productoId=String(productoIdCarrito(p)), cantidad=Number(p.cantidad)
    if (p.productoId==null) return {productoId,cantidad}
    const color=p.varianteColor??'', talla=p.varianteTalla??''
    if ((!color&&!talla)||p.id!==claveVariante(productoId,color,talla)) throw new Error('Variante del carrito inválida. Revisa tu selección.')
    return {productoId,cantidad,varianteId:await idVarianteCompra(color,talla)}
  }))
}
