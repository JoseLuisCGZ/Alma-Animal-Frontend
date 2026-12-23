import { consultarInvitado, confirmarInvitado, iniciarInvitado, crearPedidoInvitado, recuperarPedidoInvitado, pagoInvitado, comprobarInvitado, obtenerPedidoInvitado } from '../../services/invitadosService'
import { guardarSesion, limpiarSesionLocal } from '../../services/sesionService'
import { prepararRespuesta } from './fetchCsrfMock'
const respuesta=d=>Promise.resolve({status:200,ok:true,json:async()=>d})
const identidad={id:9,correo:'demo@example.com'}
const desafio='A'.repeat(43),clave='5ec16f32-b3d4-4cd6-8a12-ff031cecc99a'
describe('Compra segura como invitado',()=>{
  beforeEach(()=>{limpiarSesionLocal();spyOn(window,'fetch');prepararRespuesta(respuesta(identidad))})
  afterEach(()=>limpiarSesionLocal())
  it('consulta sesión incluyendo cookies y no usa autorización bearer',async()=>{expect(await consultarInvitado()).toEqual(identidad);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/invitados/sesion');expect(op.credentials).toBe('include');expect(op.headers.Authorization).toBeUndefined()})
  it('envía código con CSRF y recibe desafío',async()=>{prepararRespuesta(respuesta({desafio}));expect(await iniciarInvitado(identidad.correo)).toBe(desafio);const [,op]=fetch.calls.mostRecent().args;expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo');expect(JSON.parse(op.body)).toEqual({correo:identidad.correo})})
  it('confirma el código sin guardar tokens',async()=>{expect(await confirmarInvitado(desafio,'000123')).toEqual(identidad);const [,op]=fetch.calls.mostRecent().args;expect(JSON.parse(op.body)).toEqual({desafio,codigo:'000123'});expect(op.credentials).toBe('include')})
  it('rechaza el código inválido antes de consultar',async()=>{await expectAsync(confirmarInvitado(desafio,'123')).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('rechaza un cambio de identidad',async()=>{await expectAsync(comprobarInvitado({...identidad,id:8})).toBeRejected()})
  it('no permite una sesión de cuenta en operaciones de invitado',async()=>{guardarSesion({id:1,tipoUsuario:'Cliente'},Date.now()+60000);await expectAsync(consultarInvitado()).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('reserva con clave sin enviar importes ni identificadores de identidad',async()=>{prepararRespuesta(respuesta({id:2,usuarioId:null}));await crearPedidoInvitado({cliente:{nombre:'Demo',correo:identidad.correo},envio:{region:'metropolitana',comuna:'Santiago',direccion:'Demo'},productos:[{id:'demo',cantidad:1,precio:1}],cupon:'alma10'},clave);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/invitados/pedidos');const b=JSON.parse(op.body);expect(b.solicitudId).toBe(clave);expect(b.items).toEqual([{productoId:'demo',cantidad:1}]);expect(b.usuarioId).toBeUndefined();expect(b.invitadoId).toBeUndefined();expect(b.total).toBeUndefined()})
  it('recupera la solicitud por GET con cookie',async()=>{await recuperarPedidoInvitado(clave);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/invitados/pedidos/solicitud/'+clave);expect(op.method).toBe('GET');expect(op.credentials).toBe('include')})
  it('rechaza pedidos de cuenta',async()=>{prepararRespuesta(respuesta({id:2,usuarioId:1}));await expectAsync(obtenerPedidoInvitado(2)).toBeRejected()})
  it('consulta pago sin crear orden',async()=>{prepararRespuesta(respuesta({pedidoId:2}));await pagoInvitado(2);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/invitados/pedidos/2/pago');expect(op.method).toBe('GET')})
  it('inicia pago con CSRF y sin importe',async()=>{prepararRespuesta(respuesta({pedidoId:2}));await pagoInvitado(2,'iniciar');const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/invitados/pedidos/2/pago/iniciar');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo');expect(op.body).toBeUndefined()})
  it('rechaza respuesta de pago de otro pedido',async()=>{prepararRespuesta(respuesta({pedidoId:3}));await expectAsync(pagoInvitado(2,'sincronizar')).toBeRejected()})
})
