import { solicitarApi } from './apiService'
export const tiposUsuario = ['Vendedor','Administrador']
const ruta = id => `/usuarios/${encodeURIComponent(id)}`
const datos = u => ({ nombre:u.nombre.trim(), apellidos:u.apellidos.trim(),
  correo:u.correo.trim().toLowerCase(), tipoUsuario:u.tipoUsuario,
  contrasena:u.contrasena || null })
export const obtenerUsuarios = () => solicitarApi('/usuarios',{autenticada:true})
export const obtenerUsuarioPorId = id => solicitarApi(ruta(id),{autenticada:true})
export const agregarUsuario = u => solicitarApi('/usuarios',{autenticada:true,method:'POST',body:datos(u)})
export const actualizarUsuario = (id,u) => solicitarApi(ruta(id),{autenticada:true,method:'PUT',body:datos({...u,contrasena:null})})
export const cambiarBloqueoUsuario = (id,bloqueado) => solicitarApi(`${ruta(id)}/bloqueo`,{autenticada:true,method:'PATCH',body:{bloqueado}})
