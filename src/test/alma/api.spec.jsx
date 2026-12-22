import { guardarSesion, limpiarSesionLocal } from '../../services/sesionService'
import { prepararRespuesta } from './fetchCsrfMock'
import { solicitarApi } from '../../services/apiService'
import { obtenerCategoriasGestion, guardarCategoria } from '../../services/categoriasService'
import { crearPedido, leerSolicitud, asegurarSolicitud, retirarSolicitud, recuperarPedido } from '../../services/pedidosService'
import { actualizarTarifa } from '../../services/enviosService'
import { crearDescuento } from '../../services/descuentosService'
import { agregarProducto, obtenerProductos, obtenerProductosAdministrativos, guardarProductoConImagenes, actualizarProducto } from '../../services/productosService'
import { registrarCliente } from '../../services/registroService'
import { cambiarBloqueoUsuario } from '../../services/usuariosService'
function sesion(){guardarSesion({id:1,tipoUsuario:'Cliente'},Date.now()+3600000)}
function respuesta(datos,status=200){return Promise.resolve({status,ok:status>=200&&status<300,json:async()=>datos})}
describe('Contratos REST (fetch simulado, no usa MySQL)',()=>{
 beforeEach(()=>{limpiarSesionLocal();spyOn(window,'fetch')});afterEach(()=>limpiarSesionLocal())
 it('consulta categorías de gestión con sesión',async()=>{sesion();prepararRespuesta(respuesta([]));await obtenerCategoriasGestion();const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/api/v1/categorias/gestion');expect(op.credentials).toBe('include')})
 it('guarda categoría normalizada',async()=>{sesion();prepararRespuesta(respuesta({id:2},201));await guardarCategoria(null,{nombre:' Juguetes ',orden:'4',activo:true});const op=fetch.calls.mostRecent().args[1];expect(op.method).toBe('POST');expect(JSON.parse(op.body)).toEqual({nombre:'Juguetes',orden:4,activo:true})})
 it('rechaza orden de categoría decimal',()=>{expect(()=>guardarCategoria(null,{nombre:'Juguetes',orden:'1.5',activo:true})).toThrow();expect(fetch).not.toHaveBeenCalled()})
 it('registra accesorio sin volumen ni campos florales',async()=>{
   sesion();prepararRespuesta(respuesta({tipoProducto:'ACCESORIO',contenidoMl:null,precio:5990,stock:2},201));
   const p=await agregarProducto({tipoProducto:'ACCESORIO',nombre:'Collar',descripcion:'Demo',precio:5990,stock:2,categoria:'Accesorios',material:'Nylon',tamanio:'M',color:'Azul'});
   const body=JSON.parse(fetch.calls.mostRecent().args[1].body);
   expect(body.tipoProducto).toBe('ACCESORIO');expect(body.contenidoMl).toBeNull();expect(body.ingredientes).toBeNull();expect(body.advertencia).toBeNull();expect(body.material).toBe('Nylon');expect(p.contenidoMl).toBeNull();
 })
 it('no envía preparado floral sin volumen',async()=>{
   sesion();await expectAsync(agregarProducto({tipoProducto:'FLORAL',nombre:'Demo',advertencia:'Demo'})).toBeRejectedWithError('Indica el contenido del frasco en ml.');expect(fetch).not.toHaveBeenCalled()
 })
 it('consulta productos sin token',async()=>{prepararRespuesta(respuesta([]));await obtenerProductos();const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/api/v1/productos');expect(op.headers.Authorization).toBeUndefined();expect(op.credentials).toBe('omit')})
 it('consulta administrativa con cookie sin Bearer',async()=>{sesion();prepararRespuesta(respuesta([]));await obtenerProductosAdministrativos();expect(fetch.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();expect(fetch.calls.mostRecent().args[1].credentials).toBe('include')})
 it('rechaza solicitud protegida sin sesión',async()=>{await expectAsync(solicitarApi('/boletas',{autenticada:true})).toBeRejected();expect(fetch).not.toHaveBeenCalled()})
 it('propaga 403',async()=>{prepararRespuesta(respuesta({error:'Sin permisos'},403));await expectAsync(solicitarApi('/productos')).toBeRejectedWithError('Sin permisos')})
 it('acepta respuesta 204',async()=>{prepararRespuesta(respuesta(null,204));expect(await solicitarApi('/productos/demo',{method:'DELETE'})).toBeNull()})
 it('crea un pedido sin enviar totales calculados por el cliente',async()=>{sesion();prepararRespuesta(respuesta({id:1,estado:'Pendiente de pago'},201));const p=await crearPedido({cliente:{nombre:'Demo',correo:'demo@example.com'},envio:{region:'metropolitana',comuna:'Santiago',direccion:'Demo'},productos:[{id:'demo',cantidad:2,precio:1}],cupon:' bienvenida10 '},'5ec16f32-b3d4-4cd6-8a12-ff031cecc99a');const body=JSON.parse(fetch.calls.mostRecent().args[1].body);expect(body.solicitudId).toBe('5ec16f32-b3d4-4cd6-8a12-ff031cecc99a');expect(body.items).toEqual([{productoId:'demo',cantidad:2}]);expect(body.cupon).toBe('BIENVENIDA10');expect(body.total).toBeUndefined();expect(p.estado).toBe('Pendiente de pago')})
 it('reutiliza la clave de solicitud hasta recibir el pedido',()=>{
   sessionStorage.removeItem('almaAnimal_solicitud_9001');sessionStorage.removeItem('almaAnimal_solicitud_9002');
   try{const clave=asegurarSolicitud(9001);expect(asegurarSolicitud(9001)).toBe(clave);expect(leerSolicitud(9001)).toBe(clave);
     expect(asegurarSolicitud(9002)).not.toBe(clave);retirarSolicitud(9001,'otra');expect(leerSolicitud(9001)).toBe(clave);
     retirarSolicitud(9001,clave);expect(leerSolicitud(9001)).toBeNull();expect(asegurarSolicitud(9001)).not.toBe(clave)}
   finally{sessionStorage.removeItem('almaAnimal_solicitud_9001');sessionStorage.removeItem('almaAnimal_solicitud_9002')}
 })
 it('recupera el pedido propio con GET y sin crear otra reserva',async()=>{
   sesion();prepararRespuesta(respuesta({id:42,usuarioId:1}));
   const resultado=await recuperarPedido('5ec16f32-b3d4-4cd6-8a12-ff031cecc99a');
   expect(resultado.id).toBe(42);const [url,op]=fetch.calls.mostRecent().args;
   expect(url).toContain('/boletas/mias/solicitud/5ec16f32-b3d4-4cd6-8a12-ff031cecc99a');expect(op.method).toBe('GET');expect(op.credentials).toBe('include')
 })
 it('rechaza una creación sin clave antes de enviar la solicitud',()=>{
   expect(()=>crearPedido({},null)).toThrow();expect(fetch).not.toHaveBeenCalled()
 })
 it('conserva el stock original al editar con imágenes',async()=>{
   sesion();prepararRespuesta(respuesta({id:'demo',stock:25}));
   await guardarProductoConImagenes('demo',{nombre:'Demo',descripcion:'Demo',advertencia:'Demo',contenidoMl:30,precio:12990,stock:25,stockOriginal:17,categoria:'Terapia floral'},[])
   const body=fetch.calls.mostRecent().args[1].body
   const producto=JSON.parse(await body.get('producto').text())
   expect(producto.stock).toBe(25);expect(producto.stockOriginal).toBe(17)
 })
 it('rechaza edición de imágenes sin referencia de stock',async()=>{
   sesion();await expectAsync(guardarProductoConImagenes('demo',{stock:25},[])).toBeRejected();expect(fetch).not.toHaveBeenCalled()
 })
 it('rechaza ajuste de stock antiguo por la API auxiliar sin referencia',async()=>{
   sesion();await expectAsync(actualizarProducto('demo',{stock:25})).toBeRejected();expect(fetch).not.toHaveBeenCalled()
 })
 it('no activa tarifa sin costo',()=>{expect(()=>actualizarTarifa('metropolitana',{costo:'',activo:true})).toThrow();expect(fetch).not.toHaveBeenCalled()})
 it('rechaza tarifa decimal',()=>expect(()=>actualizarTarifa('metropolitana',{costo:3.5,activo:true})).toThrow())
 it('normaliza el cupón',async()=>{sesion();prepararRespuesta(respuesta({id:1},201));await crearDescuento({codigo:' demo10 ',porcentaje:10,activo:true});expect(JSON.parse(fetch.calls.mostRecent().args[1].body).codigo).toBe('DEMO10')})
 it('envía los límites del cupón y compra mínima en pesos enteros',async()=>{sesion();prepararRespuesta(respuesta({id:1},201));await crearDescuento({codigo:'ALMA10',porcentaje:10,activo:true,limiteTotal:'20',limiteCliente:'1',compraMinima:'15000'});const b=JSON.parse(fetch.calls.mostRecent().args[1].body);expect(b.limiteTotal).toBe(20);expect(b.limiteCliente).toBe(1);expect(b.compraMinima).toBe(15000)})
 it('omite límites vacíos y rechaza límites inválidos sin enviar solicitud',async()=>{sesion();expect(()=>crearDescuento({codigo:'ALMA10',porcentaje:10,activo:true,limiteTotal:1,limiteCliente:2})).toThrow();expect(()=>crearDescuento({codigo:'ALMA10',porcentaje:10,activo:true,compraMinima:12.5})).toThrow();expect(fetch).not.toHaveBeenCalled();prepararRespuesta(respuesta({id:1},201));await crearDescuento({codigo:'ALMA10',porcentaje:10,activo:true,limiteTotal:'',limiteCliente:'',compraMinima:''});const b=JSON.parse(fetch.calls.mostRecent().args[1].body);expect(b.limiteTotal).toBeNull();expect(b.limiteCliente).toBeNull();expect(b.compraMinima).toBeNull()})
 it('registro solo envía datos básicos',async()=>{prepararRespuesta(respuesta({desafio:'a'.repeat(43)},202));await registrarCliente({run:'12.345.678-5',nombre:'Demo',apellidos:'Prueba',correo:'demo@example.com',contrasena:'demo-solo-prueba',confirmarContrasena:'demo-solo-prueba',tipoUsuario:'Administrador',direccion:'Demo',fechaNacimiento:'2000-01-01'});const body=JSON.parse(fetch.calls.mostRecent().args[1].body);expect(body).toEqual({nombre:'Demo',apellidos:'Prueba',correo:'demo@example.com',contrasena:'demo-solo-prueba'})})
 it('bloquea mediante PATCH, sin eliminar la cuenta',async()=>{sesion();prepararRespuesta(respuesta({id:1,bloqueado:true}));await cambiarBloqueoUsuario(1,true);const [url,op]=fetch.calls.mostRecent().args;expect(url).toContain('/usuarios/1/bloqueo');expect(op.method).toBe('PATCH');expect(op.headers['X-XSRF-TOKEN']).toBe('csrf-demo');expect(JSON.parse(op.body)).toEqual({bloqueado:true})})
})
