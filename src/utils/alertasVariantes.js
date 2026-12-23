import { tieneVariantes } from './variantesBorrador'

// El umbral del producto se aplica a cada combinación habilitada.
// Los borradores con variantes también se revisan, identificados como no publicados.
export function alertasInventario(producto) {
  const config = producto.variantesBorrador
  const variantes = tieneVariantes(config)
  if (!producto.activo && !variantes) return []
  const umbral = producto.stockCritico == null || producto.stockCritico === '' ? null : Number(producto.stockCritico)
  const items = variantes ? (config.items ?? []).filter(i => i.activo === true) : [{color:'',talla:'',stock:producto.stock}]
  return items.flatMap(i => {
    const stock = Number(i.stock)
    if (i.stock == null || i.stock === '' || !Number.isInteger(stock) || stock < 0) return []
    if (stock !== 0 && !(umbral != null && Number.isFinite(umbral) && stock <= umbral)) return []
    return [{productoId:producto.id,nombre:producto.nombre,color:i.color || '',talla:i.talla || '',stock,agotado:stock===0,borrador:!producto.activo,hex:config?.colores?.find(c=>c.nombre===i.color)?.hex}]
  })
}
export const etiquetaVariante = a => [a.color,a.talla].filter(Boolean).join(' · ')
export function opcionesCompra(config, color, talla) {
  const items = (config?.items ?? []).filter(i=>i.activo===true)
  const colores = (config?.colores ?? []).filter(c=>items.some(i=>i.color===c.nombre))
  const tallas = (config?.tallas ?? []).filter(t=>items.some(i=>i.talla===t && (!config.usaColores || !color || i.color===color)))
  const item = items.find(i=>(!config?.usaColores||i.color===color)&&(!config?.usaTallas||i.talla===talla)) ?? null
  return {colores,tallas,item}
}
