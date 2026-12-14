import { useCallback } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import { obtenerSesion } from '../../services/sesionService'
import { obtenerProductosAdministrativos, obtenerProductos } from '../../services/productosService'
import { obtenerPedidos } from '../../services/pedidosService'
import { useDatos, dinero, fecha, esAdmin } from './adminUtils'
import AdminCupones from './AdminCupones'
import AdminDespachos from './AdminDespachos'
import AccesosAdmin from '../../components/AccesosAdmin'
import ReportesExcel from '../../components/ReportesExcel'
function Resumen(){
  const admin=esAdmin(obtenerSesion())
  const cargar=useCallback(async()=>{const [productos,pedidos]=await Promise.all([admin?obtenerProductosAdministrativos():obtenerProductos(),obtenerPedidos()]);return {productos,pedidos}},[admin])
  const {datos,error,cargando,recargar}=useDatos(cargar)
  const productos=datos?.productos??[], pedidos=datos?.pedidos??[]
  const activos=productos.filter(p=>p.activo), bajos=activos.filter(p=>p.stockCritico!=null&&p.stock<=p.stockCritico)
  const confirmados=pedidos.filter(p=>['Confirmado','En preparación','Enviado','Entregado'].includes(p.estado))
  return <AdminLayout title="Resumen de la tienda" description={admin?'Gestiona tu negocio desde un solo lugar.':'Consulta el catálogo y los pedidos. Acceso de solo lectura.'} action={<button className="aa-admin-secondary" onClick={recargar} disabled={cargando}>Actualizar</button>}>
    <AccesosAdmin admin={admin}/>
    {admin&&datos&&!cargando&&!error&&<ReportesExcel productos={productos} pedidos={pedidos}/>}
    {error&&<p role="alert" className="aa-admin-error">{error}</p>}{cargando?<p role="status">Cargando resumen…</p>:datos&&<><div className="aa-admin-metrics">{[['Productos activos',activos.length],['Stock bajo',bajos.length],['Reservas pendientes',pedidos.filter(p=>p.estado==='Pendiente de pago').length],['Total de pedidos confirmados*',dinero(confirmados.reduce((t,p)=>t+Number(p.total),0))]].map(([label,v])=><div key={label} className="aa-admin-panel"><small>{label}</small><strong>{v}</strong></div>)}</div><p className="aa-admin-note">* Acumulado de pedidos con estado confirmado o posterior; no es una conciliación de pagos. Los pedidos de prueba no generan ingresos.</p><section className="aa-admin-panel"><div className="aa-admin-sectionhead"><h2>Pedidos recientes</h2><Link to="/admin/boletas">Ver todos</Link></div>{pedidos.length===0?<p>No hay pedidos registrados.</p>:<div className="aa-admin-tablewrap"><table><thead><tr><th>Pedido</th><th>Fecha</th><th>Estado</th><th>Total</th></tr></thead><tbody>{pedidos.slice(0,6).map(p=><tr key={p.id}><td>#{p.id}</td><td>{fecha(p.fecha)}</td><td>{p.estado}</td><td>{dinero(p.total)}</td></tr>)}</tbody></table></div>}</section><section className="aa-admin-panel"><div className="aa-admin-sectionhead"><h2>Inventario por revisar</h2><Link to="/admin/productos">Ver productos</Link></div>{bajos.length?bajos.map(p=><p key={p.id}>{p.nombre} · {p.stock} unidades</p>):<p>No hay alertas de stock bajo.</p>}</section></>}
  </AdminLayout>
}
export default function AdminDashboard(){const [params]=useSearchParams();const seccion=params.get('seccion');if(!esAdmin(obtenerSesion()))return <Navigate to="/admin/productos" replace/>;if(seccion){if(seccion==='cupones')return <AdminCupones/>;if(seccion==='despachos')return <AdminDespachos/>}return <Resumen/>}
