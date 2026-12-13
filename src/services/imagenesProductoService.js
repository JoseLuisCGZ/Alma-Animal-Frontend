import { API_BASE, solicitarApi } from './apiService'

const PREFIJO = '/api/v1/productos/imagenes/'
export const MAX_FOTOS = 5
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_ORIGINAL = 12 * 1024 * 1024

export function urlImagen(ruta) {
  return typeof ruta === 'string' && ruta.startsWith(PREFIJO) ? API_BASE + ruta : ruta
}
export function rutaImagen(ruta) {
  return typeof ruta === 'string' && ruta.startsWith(API_BASE + PREFIJO) ? ruta.slice(API_BASE.length) : ruta
}
export function obtenerGaleria(id, autenticada = false) {
  return solicitarApi(`/productos/${encodeURIComponent(id)}/imagenes`, { autenticada })
}

export async function optimizarFoto(archivo) {
  if (!TIPOS_FOTO.includes(archivo.type) || archivo.size > MAX_ORIGINAL || !archivo.size)
    throw new Error('Selecciona JPG, PNG o WebP de hasta 12 MB.')
  let bitmap
  try {
    bitmap = await createImageBitmap(archivo)
    const escala = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * escala))
    canvas.height = Math.max(1, Math.round(bitmap.height * escala))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('No se pudo preparar la imagen.')
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const crearBlob = calidad => new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', calidad))
    let blob = await crearBlob(.86)
    if (blob && blob.size > 2 * 1024 * 1024) blob = await crearBlob(.65)
    if (!blob || blob.size > 2 * 1024 * 1024) throw new Error('La fotografía sigue siendo demasiado pesada.')
    return blob
  } catch (e) { throw new Error(`No se pudo preparar ${archivo.name}. ${e.message || ''}`) }
  finally { bitmap?.close() }
}
