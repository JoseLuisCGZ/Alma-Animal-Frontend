import { guardarSesion, obtenerSesion, limpiarSesionLocal, cerrarSesion, sincronizarSesion } from '../../services/sesionService'
import { prepararRespuesta } from './fetchCsrfMock'
const perfil={id:7,tipoUsuario:'Cliente',correo:'demo@example.com'}
describe('Sesión con cookie HttpOnly',()=>{
  beforeEach(()=>limpiarSesionLocal());afterEach(()=>limpiarSesionLocal())
  it('borra el token heredado y conserva solo datos públicos en memoria',()=>{
    sessionStorage.setItem('almaAnimal_sesion','jwt-viejo');guardarSesion({...perfil,token:'no-guardar'},Date.now()+3600000)
    expect(sessionStorage.getItem('almaAnimal_sesion')).toBeNull();expect(obtenerSesion().token).toBeUndefined()
  })
  it('restaura sesión exclusivamente desde el servidor',async()=>{
    spyOn(window,'fetch');prepararRespuesta({status:200,ok:true,json:async()=>({usuario:perfil,expiraEn:Date.now()+3600000})})
    await sincronizarSesion();expect(obtenerSesion().id).toBe(7);expect(fetch.calls.mostRecent().args[0]).toContain('/auth/sesion');expect(fetch.calls.mostRecent().args[1].credentials).toBe('include')
  })
  it('cierra sesión mediante POST con protección CSRF',async()=>{
    guardarSesion(perfil,Date.now()+3600000);spyOn(window,'fetch');prepararRespuesta({status:204,ok:true})
    await cerrarSesion();expect(obtenerSesion()).toBeNull();const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/auth/salir');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo')
  })
  it('no simula cierre de sesión cuando el servidor falla',async()=>{
    guardarSesion(perfil,Date.now()+3600000);spyOn(window,'fetch');prepararRespuesta({status:500,ok:false,json:async()=>({error:'fallo'})})
    await expectAsync(cerrarSesion()).toBeRejected();expect(obtenerSesion().id).toBe(7)
  })
})
