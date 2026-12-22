import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter, Routes, Route} from 'react-router-dom'
import ProductoCard from '../../components/ProductoCard'
import { SeguimientoBlueExpress } from '../../components/CheckoutPresentacion'
import Contacto from '../../pages/Contacto'
import WhatsAppFlotante from '../../components/WhatsAppFlotante'
import RutaProtegida from '../../components/RutaProtegida'
import {vaciarCarrito} from '../../services/carritoService'
import {guardarSesion, limpiarSesionLocal} from '../../services/sesionService'
import {blogs} from '../../data/blogs'
globalThis.IS_REACT_ACT_ENVIRONMENT=true
const producto={id:'demo',nombre:'Preparado demo',descripcion:'Descripción de prueba',categoria:'Preparados florales',contenidoMl:30,precio:12990,stock:2,activo:true}
function guardarRol(rol){guardarSesion({id:1,tipoUsuario:rol},Date.now()+3600000)}
describe('Vistas de Alma Animal',()=>{
 let contenedor,root
 beforeEach(()=>{vaciarCarrito();limpiarSesionLocal();contenedor=document.createElement('div');document.body.appendChild(contenedor);root=createRoot(contenedor)})
 afterEach(()=>{act(()=>root.unmount());contenedor.remove();limpiarSesionLocal();vaciarCarrito()})
 function render(vista,ruta='/'){act(()=>root.render(<MemoryRouter initialEntries={[ruta]}>{vista}</MemoryRouter>))}
 it('muestra el seguimiento de Blue Express con destino oficial fijo',()=>{
   render(<SeguimientoBlueExpress pedido={{estado:'Enviado',codigoSeguimiento:'OS-DEMO-123'}}/>);
   const enlace=contenedor.querySelector('a');expect(enlace.getAttribute('href')).toBe('https://www.blue.cl/');expect(enlace.getAttribute('rel')).toContain('noreferrer');expect(contenedor.textContent).toContain('OS-DEMO-123');
 })
 it('no ofrece seguimiento antes de entregar al transportista',()=>{render(<SeguimientoBlueExpress pedido={{estado:'En preparación',codigoSeguimiento:'OS-DEMO-123'}}/>);expect(contenedor.querySelector('a')).toBeNull();expect(contenedor.textContent).toContain('OS-DEMO-123')})
 it('no ofrece seguimiento si falta el número de OS',()=>{render(<SeguimientoBlueExpress pedido={{estado:'Enviado',codigoSeguimiento:' '}}/>);expect(contenedor.querySelector('a')).toBeNull();expect(contenedor.textContent).toBe('')})
 it('un accesorio no muestra volumen en mililitros',()=>{render(<ProductoCard producto={{...producto,nombre:'Collar demo',categoria:'Accesorios',tipoProducto:'ACCESORIO',contenidoMl:null}}/>);expect(contenedor.textContent).toContain('Collar demo');expect(contenedor.textContent).not.toContain(' ml')})
 it('muestra los datos del preparado recibido por props',()=>{render(<ProductoCard producto={producto}/>);expect(contenedor.textContent).toContain('Preparado demo');expect(contenedor.textContent).toContain('30 ml')})
 it('bloquea compra sin stock',()=>{render(<ProductoCard producto={{...producto,stock:0}} onAgregar={()=>{}}/>);expect(contenedor.querySelector('button').disabled).toBeTrue()})
 it('ejecuta la acción de añadir al carrito',()=>{const agregar=jasmine.createSpy('agregar');render(<ProductoCard producto={producto} onAgregar={agregar}/>);act(()=>contenedor.querySelector('button').click());expect(agregar).toHaveBeenCalledWith(producto)})
 it('muestra correo y WhatsApp pendiente sin formulario de consultas',()=>{render(<Contacto/>,'/contacto');expect(contenedor.querySelector('main form')).toBeNull();expect(contenedor.querySelector('main a[href="mailto:paula.almaanimal@gmail.com"]')).not.toBeNull();expect(contenedor.textContent).toContain('Próximamente disponible');expect(contenedor.querySelector('.aa-whatsapp-float')).toBeNull()})
 it('el botón del carrito dirige a contacto cuando falta el número',()=>{render(<WhatsAppFlotante/>,'/carrito');expect(contenedor.querySelector('a').getAttribute('href')).toBe('/contacto')})
 it('no muestra el botón flotante durante el pago',()=>{render(<WhatsAppFlotante/>,'/pago/20');expect(contenedor.querySelector('.aa-whatsapp-float')).toBeNull()})
 it('conserva dos artículos con detalles',()=>{expect(blogs.length).toBe(2);expect(blogs.every(b=>b.slug&&b.secciones.length>0)).toBeTrue()})
 function rutas(){return <Routes><Route path="/admin" element={<RutaProtegida rolesPermitidos={['Administrador']}><p>Panel permitido</p></RutaProtegida>}/><Route path="/login" element={<p>Inicio de sesión requerido</p>}/><Route path="/" element={<p>Acceso restringido</p>}/></Routes>}
 it('redirige a un visitante sin sesión',()=>{render(rutas(),'/admin');expect(contenedor.textContent).toContain('Inicio de sesión requerido')})
 it('redirige al cliente fuera del panel',()=>{guardarRol('Cliente');render(rutas(),'/admin');expect(contenedor.textContent).toContain('Acceso restringido')})
 it('permite administrador en el panel',()=>{guardarRol('Administrador');render(rutas(),'/admin');expect(contenedor.textContent).toContain('Panel permitido')})
})
