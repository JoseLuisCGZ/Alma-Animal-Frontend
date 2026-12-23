import { solicitarApi } from './apiService'
import { urlImagen, rutaImagen, optimizarFoto, MAX_FOTOS } from './imagenesProductoService'

// Compatibilidad temporal con las vistas antiguas. Las nuevas vistas consultarán MySQL.
export const categoriasProducto = ['Terapia floral', 'Preparados florales', 'Otros productos']

function normalizarProducto(p) {
  return { ...p, ...(p.imagen ? {imagen: urlImagen(p.imagen)} : {}), precio: Number(p.precio), precioAnterior: p.precioAnterior == null ? null : Number(p.precioAnterior),
    stock: Number(p.stock), stockCritico: p.stockCritico == null ? null : Number(p.stockCritico),
    tipoProducto: p.tipoProducto ?? 'FLORAL', contenidoMl: p.contenidoMl == null ? null : Number(p.contenidoMl), activo: p.activo === true, destacado: p.destacado === true }
}

function comprobarStockOriginal(valor) {
  if (!Number.isInteger(valor) || valor < 0 || valor > 2147483647) {
    throw new Error('Vuelve a abrir el formulario para comprobar el stock actual.')
  }
  return valor
}

function prepararProducto(datos, anterior = {}) {
  const p = { ...anterior, ...datos }
  const texto = v => v == null ? '' : String(v).trim()
  const opcional = v => texto(v) || null
  const numeroOpcional = v => v == null || v === '' ? null : Number(v)
  const tipoProducto = p.tipoProducto ?? 'FLORAL'
  if (!['FLORAL','ACCESORIO'].includes(tipoProducto)) throw new Error('Tipo de producto inválido.')
  const floral = tipoProducto === 'FLORAL'
  const contenidoMl = floral ? Number(p.contenidoMl) : null
  if (floral && (!Number.isInteger(contenidoMl) || contenidoMl < 1 || contenidoMl > 2147483647)) throw new Error('Indica el contenido del frasco en ml.')
  if (floral && !texto(p.advertencia)) throw new Error('Debes indicar la advertencia del producto.')
  return {
    nombre: texto(p.nombre), descripcion: texto(p.descripcion), precio: Number(p.precio),
    precioAnterior: numeroOpcional(p.precioAnterior), descuento: opcional(p.descuento),
    stock: Number(p.stock), stockCritico: numeroOpcional(p.stockCritico), categoria: texto(p.categoria),
    imagen: opcional(rutaImagen(p.imagen)), tipoProducto,
    proposito: floral ? opcional(p.proposito) : null, ingredientes: floral ? opcional(p.ingredientes) : null,
    modoUso: floral ? opcional(p.modoUso) : null, advertencia: opcional(p.advertencia), contenidoMl,
    material: floral ? null : opcional(p.material), tamanio: floral ? null : opcional(p.tamanio), color: floral ? null : opcional(p.color),
    activo: p.activo ?? true, destacado: p.destacado ?? false,
    ...(p.variantesBorrador != null ? {variantesBorrador:p.variantesBorrador} : {}),
    ...(Array.isArray(p.caracteristicas)?{caracteristicas:p.caracteristicas.map(v=>({clave:v.clave,valor:v.valor}))}:{}),
    ...(p.stockOriginal == null ? {} : {stockOriginal: comprobarStockOriginal(p.stockOriginal)})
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
  // No sustituir una referencia antigua por una lectura reciente si se envía stock.
  const modificaStock = Object.prototype.hasOwnProperty.call(datos, 'stock')
  if (modificaStock) comprobarStockOriginal(datos.stockOriginal)
  const anterior = await obtenerProductoAdministrativo(id)
  const original = comprobarStockOriginal(datos.stockOriginal ?? anterior.stock)
  return normalizarProducto(await solicitarApi(`/productos/${encodeURIComponent(id)}`, {
    autenticada: true, method: 'PUT', body: prepararProducto({...datos, stockOriginal: original}, anterior)
  }))
}

export async function eliminarProducto(id) {
  await solicitarApi(`/productos/${encodeURIComponent(id)}`, { autenticada: true, method: 'DELETE' })
  return true
}

// Guarda el producto y su galería en una sola transacción del backend.
export async function guardarProductoConImagenes(id, datos, fotos) {
  if (fotos.length > MAX_FOTOS) throw new Error('Puedes guardar hasta cinco fotografías.')
  const form = new FormData()
  const stockOriginal = id ? comprobarStockOriginal(datos.stockOriginal) : null
  form.append('producto', new Blob([JSON.stringify(prepararProducto({...datos, imagen: null, stockOriginal}))], {type:'application/json'}))
  const orden = []
  let indice = 0
  for (const foto of fotos) {
    if (foto.archivo) {
      const blob = await optimizarFoto(foto.archivo)
      form.append('archivos', blob, `foto-${indice}.jpg`)
      orden.push(`nuevo:${indice++}`)
    } else { orden.push(foto.id) }
  }
  form.append('orden', new Blob([JSON.stringify(orden)], {type:'application/json'}))
  const ruta = id ? `/productos/${encodeURIComponent(id)}/con-imagenes` : '/productos/con-imagenes'
  return normalizarProducto(await solicitarApi(ruta, {autenticada:true, method:id?'PUT':'POST', body:form}))
}
