import { iniciarPago, sincronizarPago, cancelarPago, enlaceCheckout } from '../../services/pagosService'
const token = () => `${btoa('{"alg":"none"}')}.${btoa(JSON.stringify({exp:Math.floor(Date.now()/1000)+3600}))}.demo`
const respuesta = datos => Promise.resolve({status:200,ok:true,json:async()=>datos})
const ejemplo = {pedidoId:3,ordenMp:'ORDTST123456789012',estadoPedido:'Pendiente de pago',estadoPago:'created',checkoutUrl:'https://www.mercadopago.cl/checkout/v1/redirect?order_id=ORDTST123456789012'}
describe('Pagos de pedidos', () => {
  beforeEach(() => { sessionStorage.setItem('almaAnimal_sesion',JSON.stringify({id:1,tipoUsuario:'Cliente',token:token()}));spyOn(window,'fetch').and.returnValue(respuesta(ejemplo)) })
  afterEach(() => sessionStorage.removeItem('almaAnimal_sesion'))
  for (const [nombre, fn] of [['iniciar',iniciarPago],['sincronizar',sincronizarPago],['cancelar',cancelarPago]]) {
    it(`envía POST autenticado para ${nombre} sin aceptar importes del navegador`, async () => {
      await fn(3)
      const [url, opciones] = fetch.calls.mostRecent().args
      expect(url).toContain(`/api/v1/pagos/pedidos/3/${nombre}`)
      expect(opciones.method).toBe('POST');expect(opciones.headers.Authorization).toMatch(/^Bearer /);expect(opciones.body).toBeUndefined()
    })
  }
  it('rechaza un ID inválido sin realizar peticiones',async()=>{await expectAsync(iniciarPago('../3')).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('rechaza la respuesta de otro pedido',async()=>{fetch.and.returnValue(respuesta({...ejemplo,pedidoId:4}));await expectAsync(iniciarPago(3)).toBeRejected()})
  it('rechaza solicitudes sin sesión',async()=>{sessionStorage.removeItem('almaAnimal_sesion');await expectAsync(iniciarPago(3)).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
  it('acepta el enlace oficial de una orden creada de prueba',()=>expect(enlaceCheckout(ejemplo)).toBe(ejemplo.checkoutUrl))
  it('rechaza enlaces externos o con credenciales',()=>{for(const url of ['https://mercadopago.cl.example.com/checkout/a','https://usuario@www.mercadopago.cl/checkout/a','http://www.mercadopago.cl/checkout/a','https://www.mercadopago.cl/otra-ruta'])expect(enlaceCheckout({...ejemplo,checkoutUrl:url})).toBeNull()})
  it('no ofrece enlaces para pagos confirmados o pedidos cancelados',()=>{expect(enlaceCheckout({...ejemplo,estadoPago:'processed'})).toBeNull();expect(enlaceCheckout({...ejemplo,estadoPedido:'Cancelado'})).toBeNull()})
  it('no ofrece enlace para una orden que no es de prueba',()=>expect(enlaceCheckout({...ejemplo,ordenMp:'ORD123456789012'})).toBeNull())
})
