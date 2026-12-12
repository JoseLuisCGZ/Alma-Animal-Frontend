import { datosDespachoGuardados, despachoRegistroValido, correoAcademicoValido } from '../../utils/datosDespacho'
import { validarContactoAlma } from '../../utils/contactoAlma'
import { enviarConsulta } from '../../services/contactoService'
import { consultarEstadoPago } from '../../services/pagosService'
describe('Cierre funcional de la tienda',()=>{
  it('recupera región y comuna del perfil',()=>expect(datosDespachoGuardados({region:'Región Metropolitana de Santiago',comuna:'La Florida',direccion:'Demo'})).toEqual({region:'metropolitana',comuna:'La Florida',direccion:'Demo'}))
  it('no inventa región ni comuna',()=>expect(datosDespachoGuardados({region:'otra',comuna:'otra'})).toEqual({region:'',comuna:'',direccion:''}))
  it('valida dirección y comuna correspondiente',()=>{expect(despachoRegistroValido({region:'Región Metropolitana de Santiago',comuna:'La Florida',direccion:'Demo'})).toBeTrue();expect(despachoRegistroValido({region:'Región Metropolitana de Santiago',comuna:'Arica',direccion:'Demo'})).toBeFalse()})
  it('rechaza dominio no indicado en el anexo',()=>{expect(correoAcademicoValido('demo@gmail.com')).toBeTrue();expect(validarContactoAlma({nombre:'Demo',correo:'demo@example.com',comentario:'Consulta'}).correo).not.toBe('')})
  it('envía consulta al servidor, no solo valida',async()=>{spyOn(window,'fetch').and.resolveTo({status:201,ok:true,json:async()=>({mensaje:'Recibida'})});await enviarConsulta({nombre:' Demo ',correo:'demo@gmail.com',comentario:' Hola '});const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/api/v1/contacto');expect(op.method).toBe('POST');expect(JSON.parse(op.body)).toEqual({nombre:'Demo',correo:'demo@gmail.com',comentario:'Hola'})})
  it('consulta el pago sin crear otra orden',async()=>{const clave='almaAnimal_sesion', anterior=sessionStorage.getItem(clave);try{const token=`${btoa('{"alg":"none"}')}.${btoa(JSON.stringify({exp:Math.floor(Date.now()/1000)+3600}))}.demo`;sessionStorage.setItem(clave,JSON.stringify({id:1,tipoUsuario:'Cliente',token}));spyOn(window,'fetch').and.resolveTo({status:204,ok:true});expect(await consultarEstadoPago(1)).toBeNull();const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/api/v1/pagos/pedidos/1');expect(op.method).toBe('GET')}finally{if(anterior===null)sessionStorage.removeItem(clave);else sessionStorage.setItem(clave,anterior)}})
})
