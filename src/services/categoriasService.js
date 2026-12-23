import { solicitarApi } from './apiService'
import { definicionesValidas } from '../utils/caracteristicas'

export function obtenerCategoriasGestion() {
  return solicitarApi('/categorias/gestion', {autenticada:true})
}
function cuerpo(datos) {
  const nombre=String(datos.nombre??'').trim()
  const orden=Number(datos.orden)
  if(!nombre||nombre.length>50) throw new Error('Indica un nombre de hasta 50 caracteres.')
  if(datos.orden==null||String(datos.orden).trim()===''||!Number.isInteger(orden)||orden<0||orden>9999) throw new Error('El orden debe ser un entero entre 0 y 9999.')
  const base={nombre,orden,activo:datos.activo===true}
  if(datos.grupo===undefined)return base
  if(!['FLORAL','ACCESORIOS','OTROS'].includes(datos.grupo))throw new Error('Selecciona un grupo válido.')
  const color=String(datos.color??'').trim().toUpperCase()
  const descripcion=String(datos.descripcion??'').trim()
  if(color&&!/^#[0-9A-F]{6}$/.test(color))throw new Error('Selecciona un color hexadecimal válido.')
  if(descripcion.length>250)throw new Error('La descripción admite hasta 250 caracteres.')
  return {...base,grupo:datos.grupo,color:color||null,descripcion:descripcion||null,...(datos.caracteristicas===undefined?{}:{caracteristicas:definicionesValidas(datos.caracteristicas)})}
}
export function guardarCategoria(id, datos) {
  return solicitarApi(id==null?'/categorias':`/categorias/${encodeURIComponent(id)}`,
    {autenticada:true,method:id==null?'POST':'PUT',body:cuerpo(datos)})
}
