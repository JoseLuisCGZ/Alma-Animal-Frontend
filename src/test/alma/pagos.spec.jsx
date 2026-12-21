import { iniciarPago, sincronizarPago, cancelarPago, enlaceCheckout } from '../../services/pagosService'
import { guardarSesion, limpiarSesionLocal } from '../../services/sesionService'
import { prepararRespuesta } from './fetchCsrfMock'
const respuesta = datos => Promise.resolve({status:200,ok:true,json:async()=>datos})
const ejemplo = {pedidoId:3,ordenMp:'ORDTST123456789012',estadoPedido:'Pendiente de pago',estadoPago:'created',checkoutUrl:'https://www.mercadopago.cl/checkout/v1/redirect?order_id=ORDTST123456789012'}
describe('Pagos de pedidos', () => {
  beforeEach(() => { guardarSesion({id:1,tipoUsuario:'Cliente'},Date.now()+3600000);spyOn(window,'fetch');prepararRespuesta(respuesta(ejemplo)) })
  afterEach(() => limpiarSesionLocal())
  for (const [nombre, fn] of [['iniciar',iniciarPago],['sincronizar',sincronizarPago],['cancelar',cancelarPago]]) {
    it(`envía POST autenticado para ${nombre} sin aceptar importes del navegador`, async () => {
      await fn(3)
      const [url, opciones] = fetch.calls.mostRecent().args
      expect(url).toContain(`/api/v1/pagos/pedidos/3/${nombre}`)
      expect(opciones.method).toBe('POST');expect(opciones.headers.Authorization).toBeUndefined();expect(opciones.headers['X-XSRF-TOKEN']).toBe('csrf-demo');expect(opciones.credentials).toBe('include');expect(opciones.body).toBeUndefined()
    })
  }
  it('rechaza un ID inválido sin realizar peticiones',async()=>{await expectAsync(iniciarPago('../3')).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('rechaza la respuesta de otro pedido',async()=>{prepararRespuesta(respuesta({...ejemplo,pedidoId:4}));await expectAsync(iniciarPago(3)).toBeRejected()})
  it('rechaza solicitudes sin sesión',async()=>{limpiarSesionLocal();await expectAsync(iniciarPago(3)).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('acepta el enlace oficial de una orden creada de prueba',()=>expect(enlaceCheckout(ejemplo)).toBe(ejemplo.checkoutUrl))
  it('rechaza enlaces externos o con credenciales',()=>{for(const url of ['https://mercadopago.cl.example.com/checkout/a','https://usuario@www.mercadopago.cl/checkout/a','http://www.mercadopago.cl/checkout/a','https://www.mercadopago.cl/otra-ruta'])expect(enlaceCheckout({...ejemplo,checkoutUrl:url})).toBeNull()})
  it('no ofrece enlaces para pagos confirmados o pedidos cancelados',()=>{expect(enlaceCheckout({...ejemplo,estadoPago:'processed'})).toBeNull();expect(enlaceCheckout({...ejemplo,estadoPedido:'Cancelado'})).toBeNull()})
  it('no ofrece enlace para una orden que no es de prueba',()=>expect(enlaceCheckout({...ejemplo,ordenMp:'ORD123456789012'})).toBeNull())
})
