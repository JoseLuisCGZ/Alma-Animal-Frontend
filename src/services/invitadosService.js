import { peticionApi } from './apiTransporte'
import { obtenerSesion } from './sesionService'
import { itemsPedido } from '../utils/variantesCarrito'
import { datosAceptacion } from '../utils/condicionesCompra'
const base='/invitados'
const desafioValido=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)
const claveValida=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v)
export function idInvitadoValido(id){return /^[1-9]\d*$/.test(String(id??''))&&Number.isSafeInteger(Number(id))}
function pedir(ruta,method='GET',body){
  if(obtenerSesion()) throw new Error('Cierra la sesión de tu cuenta antes de continuar como invitado.')
  // No usar solicitarApi sin autenticación: omite las cookies en GET.
  return peticionApi(base+ruta,{method,body})
}
function identidad(d){if(!idInvitadoValido(d?.id)||typeof d.correo!=='string'||!d.correo)throw new Error('Identidad de invitado inválida.');return d}
export async function consultarInvitado(){return identidad(await pedir('/sesion'))}
export async function iniciarInvitado(correo){const d=await pedir('/iniciar','POST',{correo:correo.trim()});if(!desafioValido(d?.desafio))throw new Error('Verificación inválida.');return d.desafio}
export async function confirmarInvitado(desafio,codigo){if(!desafioValido(desafio)||!/^\d{6}$/.test(codigo))throw new Error('Introduce los seis dígitos del código.');return identidad(await pedir('/confirmar','POST',{desafio,codigo}))}
export async function reenviarInvitado(desafio){if(!desafioValido(desafio))throw new Error('Verificación inválida.');return pedir('/reenviar','POST',{desafio})}
export const salirInvitado=()=>pedir('/salir','POST')
export async function comprobarInvitado(esperado){const actual=await consultarInvitado();if(actual.id!==esperado.id||actual.correo!==esperado.correo){const e=new Error('Cambió la sesión del invitado. Verifica tu correo nuevamente.');e.status=401;throw e}return actual}
export const listarPedidosInvitado=()=>pedir('/pedidos')
export async function obtenerPedidoInvitado(id){if(!idInvitadoValido(id))throw new Error('Pedido inválido.');const p=await pedir(`/pedidos/${id}`);if(String(p?.id)!==String(id)||p.usuarioId!==null)throw new Error('Pedido inválido.');return p}
export async function recuperarPedidoInvitado(clave){if(!claveValida(clave))throw new Error('Clave de solicitud inválida.');return pedir(`/pedidos/solicitud/${clave}`)}
export function crearPedidoInvitado(datos,solicitudId){
  if(!claveValida(solicitudId))throw new Error('Clave de solicitud inválida.')
  return itemsPedido(datos.productos).then(items=>pedir('/pedidos','POST',{clienteNombre:datos.cliente.nombre.trim(),clienteCorreo:datos.cliente.correo.trim(),clienteTelefono:String(datos.cliente.telefono??'').trim()||null,envioRegion:datos.envio.region,envioComuna:datos.envio.comuna,envioDireccion:datos.envio.direccion.trim(),items,cupon:String(datos.cupon??'').trim().toUpperCase()||null,solicitudId,...datosAceptacion(datos)}))
}
export async function pagoInvitado(id,accion){
  if(!idInvitadoValido(id)||![undefined,'iniciar','sincronizar','cancelar'].includes(accion))throw new Error('Operación de pago inválida.')
  const p=await pedir(`/pedidos/${id}/pago${accion?'/'+accion:''}`,accion?'POST':'GET')
  if((accion||p!==null)&&String(p?.pedidoId)!==String(id))throw new Error('El servidor devolvió un pedido diferente.')
  return p
}
