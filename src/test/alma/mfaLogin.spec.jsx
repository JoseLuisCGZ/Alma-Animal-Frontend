import { iniciarSesion } from '../../services/authService'
import { prepararRespuesta } from './fetchCsrfMock'
describe('Segundo factor de equipo',()=>{
  it('solicita segundo factor sin recibir una sesion',async()=>{
    spyOn(window,'fetch');prepararRespuesta({status:409,ok:false,json:async()=>({error:'MFA_REQUERIDO'})})
    try {await iniciarSesion('admin@example.com','prueba');fail('Debia solicitar segundo factor')} catch(e){expect(e.status).toBe(409);expect(e.message).toBe('MFA_REQUERIDO')}
    expect(JSON.parse(fetch.calls.mostRecent().args[1].body).codigoMfa).toBeUndefined()
  })
  it('envia codigo y proteccion CSRF al iniciar sesion',async()=>{
    spyOn(window,'fetch');prepararRespuesta({status:200,ok:true,json:async()=>({usuario:{id:7,tipoUsuario:'Administrador'},expiraEn:Date.now()+60000})})
    await iniciarSesion('admin@example.com','prueba','123456');const [,op]=fetch.calls.mostRecent().args
    expect(JSON.parse(op.body).codigoMfa).toBe('123456');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo');expect(op.credentials).toBe('include')
  })
})
