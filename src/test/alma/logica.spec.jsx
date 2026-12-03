import { agregarAlCarrito, actualizarCantidad, calcularSubtotal, contarProductosCarrito, eliminarDelCarrito, guardarCarrito, obtenerCarrito, verificarCarrito, vaciarCarrito } from '../../services/carritoService'
import { validarContactoAlma } from '../../utils/contactoAlma'
import { normalizarRun, runValido, calcularDvRun } from '../../utils/validacionesRegistro'
import { validarEmailLogin } from '../../utils/validacionesLogin'
const producto={id:'floral-demo',nombre:'Preparado demo',precio:12990,stock:3,activo:true}
describe('Carrito Alma Animal',()=>{
 beforeEach(()=>vaciarCarrito());afterEach(()=>vaciarCarrito())
 it('inicia vacío',()=>expect(obtenerCarrito()).toEqual([]))
 it('añade un producto',()=>expect(agregarAlCarrito(producto)[0].cantidad).toBe(1))
 it('acumula unidades',()=>{agregarAlCarrito(producto);agregarAlCarrito(producto);expect(contarProductosCarrito()).toBe(2)})
 it('respeta el stock',()=>{for(let i=0;i<5;i++)agregarAlCarrito(producto);expect(contarProductosCarrito()).toBe(3)})
 it('impide añadir agotados',()=>expect(agregarAlCarrito({...producto,stock:0})).toEqual([]))
 it('impide añadir inactivos',()=>expect(agregarAlCarrito({...producto,activo:false})).toEqual([]))
 it('limita las cantidades a 20',()=>{agregarAlCarrito({...producto,stock:100});actualizarCantidad(producto.id,100,100);expect(contarProductosCarrito()).toBe(20)})
 it('calcula subtotal',()=>{agregarAlCarrito(producto);agregarAlCarrito(producto);expect(calcularSubtotal(obtenerCarrito())).toBe(25980)})
 it('elimina productos',()=>{agregarAlCarrito(producto);expect(eliminarDelCarrito(producto.id)).toEqual([])})
 it('detecta un cambio de precio',()=>{agregarAlCarrito(producto);const [p]=verificarCarrito(obtenerCarrito(),[{...producto,precio:15000}]);expect(p.precioCambio).toBeTrue();expect(p.precio).toBe(15000)})
 it('detecta stock insuficiente sin reducir la cantidad',()=>{agregarAlCarrito(producto);agregarAlCarrito(producto);const [p]=verificarCarrito(obtenerCarrito(),[{...producto,stock:1}]);expect(p.disponible).toBeFalse();expect(p.cantidad).toBe(2)})
 it('detecta productos retirados',()=>{agregarAlCarrito(producto);expect(verificarCarrito(obtenerCarrito(),[])[0].disponible).toBeFalse()})
 it('ignora datos inválidos de almacenamiento',()=>{localStorage.setItem('almaAnimal_carrito','{');expect(obtenerCarrito()).toEqual([])})
})
describe('Validaciones',()=>{
 it('normaliza RUN',()=>expect(normalizarRun('12.345.678-5')).toBe('123456785'))
 it('calcula dígito verificador',()=>expect(calcularDvRun('12345678')).toBe('5'))
 it('acepta RUN válido',()=>expect(runValido('12.345.678-5')).toBeTrue())
 it('rechaza RUN inválido',()=>expect(runValido('12.345.678-4')).toBeFalse())
 it('acepta otros dominios',()=>expect(validarEmailLogin('demo@example.com')).toBe(''))
 it('rechaza correo inválido',()=>expect(validarEmailLogin('demo')).not.toBe(''))
 it('rechaza contacto vacío',()=>expect(Object.values(validarContactoAlma({})).every(Boolean)).toBeTrue())
 it('valida contacto correcto',()=>expect(Object.values(validarContactoAlma({nombre:'Demo',correo:'demo@example.com',comentario:'Consulta de prueba'})).every(v=>v==='')).toBeTrue())
 it('rechaza comentario mayor a 500 caracteres',()=>expect(validarContactoAlma({nombre:'Demo',correo:'demo@example.com',comentario:'a'.repeat(501)}).comentario).not.toBe(''))
})
