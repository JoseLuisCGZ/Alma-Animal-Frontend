import { solicitarApi } from './apiService'
import { obtenerSesion, guardarSesion, limpiarSesionLocal } from './sesionService'
import { leerSolicitud, retirarSolicitud } from './pedidosService'

export async function actualizarPerfil(datos) {
  const anterior=obtenerSesion()
  if(anterior?.tipoUsuario!=='Cliente')throw new Error('Inicia sesión como cliente.')
  const {nombre,apellidos,telefono,region,comuna,direccion}=datos
  const usuario=await solicitarApi('/auth/perfil',{autenticada:true,method:'PUT',body:{nombre,apellidos,telefono,region,comuna,direccion}})
  const actual=obtenerSesion()
  if(!actual||actual.id!==anterior.id||actual.correo!==anterior.correo||usuario?.id!==anterior.id||usuario?.correo!==anterior.correo||usuario?.tipoUsuario!=='Cliente')throw new Error('La sesión cambió. Vuelve a abrir el perfil.')
  // No ampliar el vencimiento. Publicar los datos nuevos invalida una consulta anterior en vuelo.
  guardarSesion(usuario,actual.expiraEn)
  return usuario
}
export async function cambiarClavePerfil(actual,nueva) {
  const anterior=obtenerSesion()
  if(anterior?.tipoUsuario!=='Cliente')throw new Error('Inicia sesión como cliente.')
  await solicitarApi('/auth/perfil/contrasena',{autenticada:true,method:'POST',body:{actual,nueva}})
  // El servidor ya revocó los tokens y borró la cookie. No emitir otro POST de cierre.
  if(obtenerSesion()?.id===anterior.id)limpiarSesionLocal()
}

export async function eliminarCuenta(actual,confirmacion) {
  const anterior=obtenerSesion()
  if(anterior?.tipoUsuario!=='Cliente')throw new Error('Inicia sesión como cliente.')
  if(confirmacion!=='ELIMINAR')throw new Error('Escribe ELIMINAR para confirmar.')
  await solicitarApi('/auth/perfil/eliminar',{autenticada:true,method:'POST',body:{actual,confirmacion}})
  retirarSolicitud(anterior.id,leerSolicitud(anterior.id))
  if(obtenerSesion()?.id===anterior.id)limpiarSesionLocal()
}
