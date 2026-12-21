import { prepararRespuesta } from './fetchCsrfMock'
import { registrarCliente, confirmarRegistro, reenviarCodigoRegistro } from '../../services/registroService'
describe('Registro mediante código',()=>{
  const desafio='a'.repeat(43)
  beforeEach(()=>{spyOn(window,'fetch');prepararRespuesta({status:204,ok:true})})
  it('inicia registro y recibe desafío, nunca un código',async()=>{
    prepararRespuesta({status:202,ok:true,json:async()=>({desafio})})
    expect(await registrarCliente({nombre:'Ana',apellidos:'Demo',correo:' DEMO@example.com ',contrasena:'clave-de-prueba-123'})).toEqual({desafio})
    const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/auth/codigo/iniciar');expect(JSON.parse(op.body).correo).toBe('demo@example.com')
  })
  it('envía desafío y código sin reenviar contraseña ni datos personales',async()=>{
    await confirmarRegistro(desafio,'000123');const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/auth/codigo/confirmar');expect(JSON.parse(op.body)).toEqual({desafio,codigo:'000123'});expect(op.headers.Authorization).toBeUndefined()
  })
  it('reenvía con el desafío original',async()=>{await reenviarCodigoRegistro(desafio);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/auth/codigo/reenviar');expect(JSON.parse(op.body)).toEqual({desafio})})
})
