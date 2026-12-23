import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Productos from './pages/Productos'
import DetalleProducto from './pages/DetalleProducto'
import MiCuenta from './pages/MiCuenta'
import Ofertas from './pages/Ofertas'
import Categorias from './pages/Categorias'
import Nosotros from './pages/Nosotros'
import Blogs from './pages/Blogs'
import BlogDetalle from './pages/BlogDetalle'
import Contacto from './pages/Contacto'
import PreguntasFrecuentes from './pages/PreguntasFrecuentes'
import InformacionImportante from './pages/InformacionImportante'
import PaginaLegal from './pages/PaginaLegal'
import { ScrollAlCambiarPagina, InicioConRedireccion } from './components/NavegacionPagina'
import Registro from './pages/Registro'
import Login from './pages/Login'
import CuentaCorreo from './pages/CuentaCorreo'
import Carrito from './pages/Carrito'
import Checkout from './pages/Checkout'
import CheckoutInvitado from './pages/CheckoutInvitado'
import PedidosInvitado, { PagoInvitado, RetornoPago } from './pages/PedidosInvitado'
import CompraExitosa from './pages/CompraExitosa'
import CompraFallida from './pages/CompraFallida'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProductos from './pages/admin/AdminProductos'
import AdminCategorias from './pages/admin/AdminCategorias'
import ProductoFormulario from './pages/admin/ProductoFormulario'
import AdminUsuarios from './pages/admin/AdminUsuarios'
import UsuarioFormulario from './pages/admin/UsuarioFormulario'
import AdminBoletas from './pages/admin/AdminBoletas'
import RutaProtegida from './components/RutaProtegida'
import RutaSoloInvitados from './components/RutaSoloInvitados'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppFlotante from './components/WhatsAppFlotante'
import { Link } from 'react-router-dom'
const ADMIN = ['Administrador']
const EQUIPO = ['Administrador', 'Vendedor']
function NoEncontrada(){return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section"><h1>Página no encontrada</h1><p>La dirección no está disponible.</p><Link to="/" className="aa-btn aa-btn-primary">Volver al inicio</Link></main><Footer/></div>}
export default function App(){return <Router><ScrollAlCambiarPagina/><Routes>
  <Route path="/" element={<InicioConRedireccion><Home/></InicioConRedireccion>}/>
  <Route path="/productos" element={<Productos/>}/>
  <Route path="/productos/:id" element={<DetalleProducto/>}/>
  <Route path="/ofertas" element={<Ofertas/>}/>
  <Route path="/categorias" element={<Categorias/>}/>
  <Route path="/categorias/:nombre" element={<Categorias/>}/>
  <Route path="/nosotros" element={<Nosotros/>}/>
  <Route path="/blogs" element={<Blogs/>}/>
  <Route path="/blogs/:slug" element={<BlogDetalle/>}/>
  <Route path="/contacto" element={<Contacto/>}/>
  <Route path="/privacidad" element={<PaginaLegal tipo="privacidad"/>}/>
  <Route path="/terminos-y-condiciones" element={<PaginaLegal tipo="terminos"/>}/>
  <Route path="/envios-y-devoluciones" element={<PaginaLegal tipo="envios"/>}/>
  <Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes/>}/>
  <Route path="/informacion-importante" element={<InformacionImportante/>}/>
  <Route path="/login" element={<RutaSoloInvitados><Login/></RutaSoloInvitados>}/>
  <Route path="/registro" element={<RutaSoloInvitados><Registro/></RutaSoloInvitados>}/>
  <Route path="/recuperar-cuenta" element={<CuentaCorreo key="solicitar"/>}/>
  <Route path="/confirmar-cuenta" element={<CuentaCorreo key="confirmar" confirmar/>}/>
  <Route path="/registro/google" element={<Navigate to="/registro" replace/>}/>
  <Route path="/carrito" element={<Carrito/>}/>
  <Route path="/checkout" element={<Checkout/>}/>
  <Route path="/checkout/invitado" element={<CheckoutInvitado/>}/>
  <Route path="/pedidos-invitado" element={<PedidosInvitado/>}/>
  <Route path="/pago/invitado/:id" element={<PagoInvitado/>}/>
  <Route path="/pago/:id" element={<RetornoPago/>}/>
  <Route path="/compra-exitosa" element={<CompraExitosa/>}/>
  <Route path="/compra-fallida" element={<CompraFallida/>}/>
  <Route path="/mi-cuenta" element={<RutaProtegida><MiCuenta/></RutaProtegida>}/>
  <Route path="/admin" element={<RutaProtegida rolesPermitidos={EQUIPO}><AdminDashboard/></RutaProtegida>}/>
  <Route path="/admin/productos" element={<RutaProtegida rolesPermitidos={EQUIPO}><AdminProductos/></RutaProtegida>}/>
  <Route path="/admin/categorias" element={<RutaProtegida rolesPermitidos={ADMIN}><AdminCategorias/></RutaProtegida>}/>
  <Route path="/admin/boletas" element={<RutaProtegida rolesPermitidos={EQUIPO}><AdminBoletas/></RutaProtegida>}/>
  <Route path="/admin/productos/nuevo" element={<RutaProtegida rolesPermitidos={EQUIPO}><ProductoFormulario/></RutaProtegida>}/>
  <Route path="/admin/productos/:id/editar" element={<RutaProtegida rolesPermitidos={EQUIPO}><ProductoFormulario/></RutaProtegida>}/>
  <Route path="/admin/consultas" element={<RutaProtegida rolesPermitidos={ADMIN}><Navigate to="/admin" replace/></RutaProtegida>}/>
  <Route path="/admin/usuarios" element={<RutaProtegida rolesPermitidos={ADMIN}><AdminUsuarios/></RutaProtegida>}/>
  <Route path="/admin/usuarios/nuevo" element={<RutaProtegida rolesPermitidos={ADMIN}><UsuarioFormulario/></RutaProtegida>}/>
  <Route path="/admin/usuarios/:id/editar" element={<RutaProtegida rolesPermitidos={ADMIN}><UsuarioFormulario/></RutaProtegida>}/>
  <Route path="*" element={<NoEncontrada/>}/>
</Routes><WhatsAppFlotante/></Router>}
