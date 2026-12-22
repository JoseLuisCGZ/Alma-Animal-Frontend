import { actualizarPerfil, cambiarClavePerfil, eliminarCuenta } from '../../services/perfilService'
import { guardarSesion, obtenerSesion, limpiarSesionLocal } from '../../services/sesionService'
import { prepararRespuesta } from './fetchCsrfMock'
const perfil={id:7,tipoUsuario:'Cliente',correo:'demo@example.com',nombre:'Ana',apellidos:'Demo'}
const datos={nombre:'Ana María',apellidos:'Demo',telefono:'',region:'metropolitana',comuna:'Santiago',direccion:'Demo'}
const respuesta=(datos,status=200)=>Promise.resolve({status,ok:status>=200&&status<300,json:async()=>datos})
describe('Perfil propio',()=>{
  beforeEach(()=>{limpiarSesionLocal();guardarSesion(perfil,Date.now()+3600000);spyOn(window,'fetch')})
  afterEach(()=>limpiarSesionLocal())
  it('cierra cuenta propia con CSRF y sin enviar identificador',async()=>{
    prepararRespuesta(respuesta(null,204));await eliminarCuenta('clave de prueba','ELIMINAR')
    const [url,op]=fetch.calls.mostRecent().args
    expect(url).toContain('/auth/perfil/eliminar');expect(op.method).toBe('POST');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo')
    expect(JSON.parse(op.body)).toEqual({actual:'clave de prueba',confirmacion:'ELIMINAR'});expect(obtenerSesion()).toBeNull()
  })
  it('conflicto por pedidos abiertos mantiene sesion',async()=>{
    prepararRespuesta(respuesta({error:'Pedidos pendientes'},409));await expectAsync(eliminarCuenta('clave de prueba','ELIMINAR')).toBeRejected()
    expect(obtenerSesion().id).toBe(7)
  })
  it('no envia cierre sin confirmacion explicita',async()=>{
    await expectAsync(eliminarCuenta('clave de prueba','SI')).toBeRejected();expect(fetch).not.toHaveBeenCalled()
  })
  it('actualiza únicamente campos permitidos y conserva el vencimiento',async()=>{
    const expira=obtenerSesion().expiraEn
    prepararRespuesta(respuesta({...perfil,...datos}))
    await actualizarPerfil({...datos,id:999,correo:'otro@example.com',tipoUsuario:'Administrador'})
    const [url,op]=fetch.calls.mostRecent().args
    expect(url).toContain('/auth/perfil');expect(op.method).toBe('PUT');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo')
    expect(JSON.parse(op.body)).toEqual(datos);expect(obtenerSesion().nombre).toBe('Ana María');expect(obtenerSesion().expiraEn).toBe(expira)
  })
  it('no modifica el perfil si la respuesta corresponde a otra cuenta',async()=>{
    prepararRespuesta(respuesta({...perfil,id:8}))
    await expectAsync(actualizarPerfil(datos)).toBeRejected();expect(obtenerSesion().id).toBe(7)
  })
  it('cambio de clave exitoso limpia la sesión sin segundo POST de salida',async()=>{
    prepararRespuesta(respuesta(null,204));await cambiarClavePerfil('anterior de prueba','nueva de prueba')
    expect(obtenerSesion()).toBeNull();expect(fetch.calls.mostRecent().args[0]).toContain('/auth/perfil/contrasena')
  })
  it('clave actual incorrecta no borra sesión válida',async()=>{
    prepararRespuesta(respuesta({error:'Clave incorrecta'},403));await expectAsync(cambiarClavePerfil('incorrecta','nueva de prueba')).toBeRejected()
    expect(obtenerSesion().id).toBe(7)
  })
})
