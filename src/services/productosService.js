import { solicitarApi } from './apiService'

// Compatibilidad temporal con las vistas antiguas. Las nuevas vistas consultarán MySQL.
export const categoriasProducto = ['Terapia floral', 'Preparados florales', 'Otros productos']

function normalizarProducto(p) {
  return { ...p, precio: Number(p.precio), precioAnterior: p.precioAnterior == null ? null : Number(p.precioAnterior),
    stock: Number(p.stock), stockCritico: p.stockCritico == null ? null : Number(p.stockCritico),
    contenidoMl: Number(p.contenidoMl), activo: p.activo === true, destacado: p.destacado === true }
}

function prepararProducto(datos, anterior = {}) {
  const p = { ...anterior, ...datos }
  const texto = v => v == null ? '' : String(v).trim()
  const opcional = v => texto(v) || null
  const numeroOpcional = v => v == null || v === '' ? null : Number(v)
  const contenidoMl = Number(p.contenidoMl)
  if (!Number.isInteger(contenidoMl) || contenidoMl < 1) throw new Error('Indica el contenido del frasco en ml.')
  if (!texto(p.advertencia)) throw new Error('Debes indicar la advertencia del producto.')
  return {
    nombre: texto(p.nombre), descripcion: texto(p.descripcion), precio: Number(p.precio),
    precioAnterior: numeroOpcional(p.precioAnterior), descuento: opcional(p.descuento),
    stock: Number(p.stock), stockCritico: numeroOpcional(p.stockCritico), categoria: texto(p.categoria),
    imagen: opcional(p.imagen), proposito: opcional(p.proposito), ingredientes: opcional(p.ingredientes),
    modoUso: opcional(p.modoUso), advertencia: texto(p.advertencia), contenidoMl,
    activo: p.activo ?? true, destacado: p.destacado ?? false
  }
}

export async function obtenerCategorias() {
  return solicitarApi('/categorias')
}

export async function obtenerProductos() {
  return (await solicitarApi('/productos')).map(normalizarProducto)
}

export async function obtenerProductosAdministrativos() {
  return (await solicitarApi('/productos', { autenticada: true })).map(normalizarProducto)
}

export async function obtenerProductoPorId(id) {
  return normalizarProducto(await solicitarApi(`/productos/${encodeURIComponent(id)}`))
}

export async function obtenerProductoAdministrativo(id) {
  return normalizarProducto(await solicitarApi(`/productos/${encodeURIComponent(id)}`, { autenticada: true }))
}

export async function agregarProducto(datos) {
  return normalizarProducto(await solicitarApi('/productos', {
    autenticada: true, method: 'POST', body: prepararProducto(datos)
  }))
}

export async function actualizarProducto(id, datos) {
  const anterior = await obtenerProductoAdministrativo(id)
  return normalizarProducto(await solicitarApi(`/productos/${encodeURIComponent(id)}`, {
    autenticada: true, method: 'PUT', body: prepararProducto(datos, anterior)
  }))
}

export async function eliminarProducto(id) {
  await solicitarApi(`/productos/${encodeURIComponent(id)}`, { autenticada: true, method: 'DELETE' })
  return true
}
