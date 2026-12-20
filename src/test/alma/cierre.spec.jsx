import { datosDespachoGuardados, despachoRegistroValido } from '../../utils/datosDespacho'
import { validarEmailLogin } from '../../utils/validacionesLogin'
import { crearEnlaceWhatsApp, ocultarWhatsApp } from '../../utils/canalesContacto'
import { consultarEstadoPago } from '../../services/pagosService'
describe('Cierre funcional de la tienda',()=>{
  it('recupera región y comuna del perfil',()=>expect(datosDespachoGuardados({region:'Región Metropolitana de Santiago',comuna:'La Florida',direccion:'Demo'})).toEqual({region:'metropolitana',comuna:'La Florida',direccion:'Demo'}))
  it('no inventa región ni comuna',()=>expect(datosDespachoGuardados({region:'otra',comuna:'otra'})).toEqual({region:'',comuna:'',direccion:''}))
  it('valida dirección y comuna correspondiente',()=>{expect(despachoRegistroValido({region:'Región Metropolitana de Santiago',comuna:'La Florida',direccion:'Demo'})).toBeTrue();expect(despachoRegistroValido({region:'Región Metropolitana de Santiago',comuna:'Arica',direccion:'Demo'})).toBeFalse()})
  it('acepta dominios de correo no académicos',()=>{expect(validarEmailLogin('demo@example.com')).toBe('');expect(validarEmailLogin('demo@')).not.toBe('')})
  it('no genera enlace de WhatsApp sin número comercial válido',()=>{expect(crearEnlaceWhatsApp('')).toBeNull();expect(crearEnlaceWhatsApp('https://example.com')).toBeNull();expect(crearEnlaceWhatsApp('123')).toBeNull()})
  it('genera el enlace oficial y codifica el mensaje',()=>{const enlace=new URL(crearEnlaceWhatsApp('56900000000'));expect(enlace.origin).toBe('https://wa.me');expect(enlace.pathname).toBe('/56900000000');expect(enlace.searchParams.get('text')).toContain('Alma Animal')})
  it('mantiene contacto en el carrito y lo oculta durante el pago',()=>{expect(ocultarWhatsApp('/carrito')).toBeFalse();expect(ocultarWhatsApp('/productos/demo')).toBeFalse();expect(ocultarWhatsApp('/pago/17')).toBeTrue();expect(ocultarWhatsApp('/checkout')).toBeTrue();expect(ocultarWhatsApp('/admin/productos')).toBeTrue();expect(ocultarWhatsApp('/contacto')).toBeTrue()})
  it('consulta el pago sin crear otra orden',async()=>{const clave='almaAnimal_sesion', anterior=sessionStorage.getItem(clave);try{const token=`${btoa('{"alg":"none"}')}.${btoa(JSON.stringify({exp:Math.floor(Date.now()/1000)+3600}))}.demo`;sessionStorage.setItem(clave,JSON.stringify({id:1,tipoUsuario:'Cliente',token}));spyOn(window,'fetch').and.resolveTo({status:204,ok:true});expect(await consultarEstadoPago(1)).toBeNull();const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/api/v1/pagos/pedidos/1');expect(op.method).toBe('GET')}finally{if(anterior===null)sessionStorage.removeItem(clave);else sessionStorage.setItem(clave,anterior)}})
})
