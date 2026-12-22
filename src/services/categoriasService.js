import { solicitarApi } from './apiService'

export function obtenerCategoriasGestion() {
  return solicitarApi('/categorias/gestion', {autenticada:true})
}
function cuerpo(datos) {
  const nombre=String(datos.nombre??'').trim()
  const orden=Number(datos.orden)
  if(!nombre||nombre.length>50) throw new Error('Indica un nombre de hasta 50 caracteres.')
  if(datos.orden==null||String(datos.orden).trim()===''||!Number.isInteger(orden)||orden<0||orden>9999) throw new Error('El orden debe ser un entero entre 0 y 9999.')
  return {nombre,orden,activo:datos.activo===true}
}
export function guardarCategoria(id, datos) {
  return solicitarApi(id==null?'/categorias':`/categorias/${encodeURIComponent(id)}`,
    {autenticada:true,method:id==null?'POST':'PUT',body:cuerpo(datos)})
}
