import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { obtenerSesion, cerrarSesion } from '../services/sesionService'
import { obtenerMisPedidos } from '../services/pedidosService'
import { SeguimientoBlueExpress } from '../components/CheckoutPresentacion'
import { DatosPerfilCliente, SeguridadPerfilCliente } from '../components/PerfilCliente'
import { formatearCLP } from '../services/carritoService'
import '../styles/alma.css'

function fecha(valor) {
  if (!valor) return 'Sin fecha registrada'
  const d = new Date(valor)
  return Number.isNaN(d.getTime()) ? String(valor) : d.toLocaleString('es-CL',{dateStyle:'medium',timeStyle:'short'})
}
const dinero = v => formatearCLP(Number(v ?? 0))
function Pedido({ pedido:p }) {
  return <details className="aa-order"><summary><div><strong>Pedido #{p.id}</strong><small>{fecha(p.fecha)}</small></div><span className="aa-order-status" data-estado={p.estado}>{p.estado}</span><strong>{dinero(p.total)}</strong></summary>
    <div className="aa-order-body">
      {p.estado==='Pendiente de pago'&&<><p className="aa-message">Este pedido está pendiente de confirmación. Si ya pagaste, verifica el estado antes de realizar otra compra.{p.fechaExpiracion&&<> Vencimiento inicial de la reserva: {fecha(p.fechaExpiracion)}.</>}</p>{import.meta.env.DEV&&<Link to={`/pago/${p.id}`} className="aa-btn aa-btn-primary">Gestionar pago</Link>}</>}
      <h3>Productos</h3><ul className="aa-order-items">{(p.detalles??[]).map((d,i)=><li key={d.id??i}><span>{d.productoNombre}{(d.varianteColor||d.varianteTalla)&&` (${[d.varianteColor,d.varianteTalla].filter(Boolean).join(' · ')})`} × {d.cantidad}</span><strong>{dinero(d.subtotal??Number(d.precioUnitario)*Number(d.cantidad))}</strong></li>)}</ul>
      <dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{dinero(p.subtotal)}</dd></div><div><dt>Descuento{p.cupon?` (${p.cupon})`:''}</dt><dd>−{dinero(p.descuento)}</dd></div><div><dt>Despacho</dt><dd>{dinero(p.costoEnvio)}</dd></div><div><dt>Total del pedido</dt><dd>{dinero(p.total)}</dd></div></dl>
      <h3>Despacho</h3><p>{[p.envioDireccion,p.envioComuna,p.envioRegion].filter(Boolean).join(', ')||'Sin dirección registrada'}</p><SeguimientoBlueExpress pedido={p}/>
    </div></details>
}
export default function MiCuenta() {
  const navigate=useNavigate()
  const [sesion,setSesion]=useState(obtenerSesion)
  const [resultado,setResultado]=useState({id:null,pedidos:[],error:''})
  const [intento,setIntento]=useState(0)
  const [parametros,setParametros]=useSearchParams()
  const solicitada=parametros.get('seccion')
  const seccion=['seguridad','pedidos'].includes(solicitada)?solicitada:'datos'
  function setSeccion(valor){setParametros(actual=>{const siguiente=new URLSearchParams(actual);if(valor==='datos')siguiente.delete('seccion');else siguiente.set('seccion',valor);return siguiente},{replace:true})}
  const [filtro,setFiltro]=useState('')
  const id=sesion?.id
  const cliente=sesion?.tipoUsuario==='Cliente'
  useEffect(()=>{const actualizar=()=>setSesion(obtenerSesion());window.addEventListener('sesionActualizada',actualizar);return()=>window.removeEventListener('sesionActualizada',actualizar)},[])
  useEffect(()=>{
    if(id==null||!cliente)return
    let vigente=true
    obtenerMisPedidos().then(pedidos=>{if(vigente)setResultado({id,pedidos,error:''})}).catch(err=>{if(vigente)setResultado({id,pedidos:[],error:err.message||'No se pudieron consultar los pedidos.'})})
    return()=>{vigente=false}
  },[id,cliente,intento])
  useEffect(()=>{setFiltro('')},[id])
  if(!sesion)return <Navigate to="/login" replace/>
  const perfil=[['Nombre',`${sesion.nombre??''} ${sesion.apellidos??''}`.trim()],['Correo electrónico',sesion.correo],['Tipo de cuenta',sesion.tipoUsuario],['Teléfono',sesion.telefono],['Dirección',[sesion.direccion,sesion.comuna,sesion.region].filter(Boolean).join(', ')]]
  const visibles=resultado.pedidos.filter(p=>!filtro||p.estado===filtro).slice().sort((a,b)=>Number(b.id)-Number(a.id))
  const cerrar=async()=>{try{await cerrarSesion();navigate('/',{replace:true})}catch(e){window.alert(e.message||'No se pudo cerrar la sesión.')}}
  return <div className="aa-home aa-account-page"><Navbar/><main className="aa-wrap aa-section"><span className="aa-eyebrow">Tu espacio personal</span><h1>Mi cuenta</h1><p>Hola, {sesion.nombre}. {cliente?'Administra tus datos, seguridad y compras.':'Consulta tus datos y accede al panel de trabajo.'}</p><div className="aa-account-grid">
    <aside className="aa-form-panel aa-profile"><h2>{sesion.nombre} {sesion.apellidos}</h2><p>{sesion.tipoUsuario}</p>
      {cliente?<nav className="aa-form" aria-label="Apartados de mi cuenta">{[['datos','Información personal'],['seguridad','Seguridad'],['pedidos','Mis pedidos']].map(([k,v])=><button key={k} type="button" aria-pressed={seccion===k} className={`aa-btn ${seccion===k?'aa-btn-primary':'aa-btn-outline'}`} onClick={()=>setSeccion(k)}>{v}</button>)}</nav>:<><dl>{perfil.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||'No indicado'}</dd></div>)}</dl><small>La gestión de credenciales del equipo conserva su procedimiento con segundo factor.</small></>}
      <button type="button" className="aa-btn aa-btn-outline" onClick={cerrar}>Cerrar sesión</button>
    </aside>
    {cliente&&seccion==='datos'&&<DatosPerfilCliente key={id} sesion={sesion}/>}
    {cliente&&seccion==='seguridad'&&<SeguridadPerfilCliente key={id}/>}
    {(!cliente||seccion==='pedidos')&&<section className="aa-form-panel aa-orders" aria-labelledby="orders-title"><h2 id="orders-title">{cliente?'Mis pedidos':'Panel de trabajo'}</h2>{!cliente?<><p>Consulta la gestión de la tienda desde el panel correspondiente a tu rol.</p><Link className="aa-btn aa-btn-primary" to="/admin">Ir al panel</Link></>:resultado.id!==id?<p role="status">Cargando pedidos…</p>:resultado.error?<><p className="aa-form-error" role="alert">{resultado.error}</p><button type="button" className="aa-btn aa-btn-outline" onClick={()=>{setResultado({id:null,pedidos:[],error:''});setIntento(n=>n+1)}}>Reintentar</button></>:resultado.pedidos.length===0?<><p>Todavía no tienes pedidos registrados.</p><Link to="/productos" className="aa-btn aa-btn-primary">Explorar tienda</Link></>:<><button type="button" className="aa-btn aa-btn-outline aa-refresh" onClick={()=>{setResultado({id:null,pedidos:[],error:''});setIntento(n=>n+1)}}>Actualizar pedidos</button><label htmlFor="perfil-filtro-pedidos">Filtrar por estado</label><select id="perfil-filtro-pedidos" className="aa-input" value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos los pedidos</option>{['Pendiente de pago','Confirmado','En preparación','Enviado','Entregado','Cancelado'].map(e=><option key={e}>{e}</option>)}</select>{visibles.length?visibles.map(p=><Pedido key={p.id} pedido={p}/>):<p>No hay pedidos en este estado.</p>}</>}</section>}
  </div></main><Footer/></div>
}
