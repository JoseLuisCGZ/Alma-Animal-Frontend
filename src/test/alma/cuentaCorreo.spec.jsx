import { prepararRespuesta } from './fetchCsrfMock'
import { solicitarEnlace, confirmarCuenta } from '../../services/cuentaCorreoService'
describe('Correo de cuenta',()=>{
  beforeEach(()=>{spyOn(window,'fetch');prepararRespuesta({status:204,ok:true})})
  it('solicita un enlace sin credenciales ni token de sesion',async()=>{
    await solicitarEnlace(' Demo@Example.com ');const [url,op]=fetch.calls.mostRecent().args
    expect(url).toContain('/auth/correo/solicitar');expect(op.method).toBe('POST');expect(op.headers.Authorization).toBeUndefined();expect(JSON.parse(op.body)).toEqual({correo:'demo@example.com'})
  })
  it('envía el token de recuperación en el cuerpo y no en la URL',async()=>{
    await confirmarCuenta('token-de-prueba','clave-de-prueba-123');const [url,op]=fetch.calls.mostRecent().args
    expect(url).toContain('/auth/correo/confirmar');expect(url).not.toContain('token-de-prueba');expect(JSON.parse(op.body)).toEqual({token:'token-de-prueba',contrasena:'clave-de-prueba-123'})
  })
})
