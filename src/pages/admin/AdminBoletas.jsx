import { confirmarOperacion } from '../../components/ModalConfirmacion'
import { useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { obtenerSesion } from '../../services/sesionService'
import { obtenerBoletas,cambiarEstadoBoleta,actualizarSeguimiento } from '../../services/boletasService'
import { useDatos, dinero, fecha, esAdmin } from './adminUtils'
const siguiente={'Pendiente de pago':'Cancelado','Confirmado':'En preparación','En preparación':'Enviado','Enviado':'Entregado'}
function Pedido({p,admin,recargar}) {
  const [codigo,setCodigo]=useState(p.codigoSeguimiento??''),[error,setError]=useState(''),[ocupado,setOcupado]=useState(false)
  async function ejecutar(fn){if(ocupado)return;setOcupado(true);setError('');try{await fn();await recargar()}catch(e){setError(e.message)}finally{setOcupado(false)}}
  const estado=siguiente[p.estado]
  const puedeCambiar=estado && (admin || estado!=='Cancelado')
  return <details className="aa-admin-order"><summary><strong>Pedido #{p.id}</strong><span>{fecha(p.fecha)}</span><span>{p.estado}</span><strong>{dinero(p.total)}</strong></summary>
    <div className="aa-admin-orderbody"><h3>Detalle</h3><p>{p.clienteNombre} · {p.clienteCorreo} · {p.clienteTelefono||'Sin teléfono'}</p><p>{p.envioDireccion}, {p.envioComuna}, {p.envioRegion}</p>
      <div className="aa-admin-tablewrap"><table><thead><tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr></thead><tbody>{(p.detalles??[]).map((d,i)=><tr key={d.id??i}><td>{d.productoNombre}{(d.varianteColor||d.varianteTalla)&&` (${[d.varianteColor,d.varianteTalla].filter(Boolean).join(' · ')})`}</td><td>{d.cantidad}</td><td>{dinero(d.subtotal)}</td></tr>)}</tbody></table></div>
      <p>Subtotal: {dinero(p.subtotal)} · Descuento: {dinero(p.descuento)} {p.cupon?`(${p.cupon})`:''} · Despacho: {dinero(p.costoEnvio)}</p><p>Seguimiento: {p.codigoSeguimiento||'Sin registrar'}</p>
      {p.estado==='En preparación'&&<div className="aa-admin-note"><p>Blue Express: prepara el paquete, comprueba su peso y medidas, y genera una etiqueta prepagada. Si ya generaste una, utiliza esa misma orden de servicio.</p><a className="aa-admin-secondary" href="https://app.bluex.cl/" target="_blank" rel="noopener noreferrer">Abrir plataforma de envíos</a><p>Registra el número de OS y marca como enviado solo después de entregar el paquete al transportista.</p></div>}
      {p.estado==='Pendiente de pago'&&<p>Reserva hasta: {fecha(p.fechaExpiracion)}. No existe pago confirmado.</p>}
      <div className="aa-admin-actions">
        {['En preparación','Enviado'].includes(p.estado)&&<form onSubmit={e=>{e.preventDefault();ejecutar(()=>actualizarSeguimiento(p.id,codigo))}}><label>Número de seguimiento (OS)<input required maxLength={100} value={codigo} onChange={e=>setCodigo(e.target.value)}/></label><button className="aa-admin-secondary" disabled={ocupado}>Guardar seguimiento</button></form>}
        {puedeCambiar&&<button className="aa-admin-secondary" disabled={ocupado||(estado==='Enviado'&&!p.codigoSeguimiento)} onClick={async()=>{if(await confirmarOperacion({titulo:estado==='Cancelado'?'¿Cancelar reserva?':'¿Cambiar estado del pedido?',mensaje:`El pedido #${p.id} pasará a ${estado}.`,accion:estado==='Cancelado'?'Cancelar reserva':'Confirmar cambio',peligro:estado==='Cancelado'}))ejecutar(()=>cambiarEstadoBoleta(p.id,estado))}}>{estado==='Cancelado'?'Cancelar reserva':`Marcar ${estado.toLowerCase()}`}</button>}
      </div>
      {error&&<p className="aa-admin-error" role="alert">{error}</p>}
    </div></details>
}
export default function AdminBoletas(){const admin=esAdmin(obtenerSesion()),{datos,error,cargando,recargar}=useDatos(obtenerBoletas);const [filtro,setFiltro]=useState(''),[busqueda,setBusqueda]=useState('');const pedidos=(datos??[]).filter(p=>(!filtro||p.estado===filtro)&&`${p.id} ${p.clienteNombre} ${p.clienteCorreo}`.toLowerCase().includes(busqueda.toLowerCase()));return <AdminLayout title="Pedidos" description="Consulta las reservas y el estado de los despachos. Los pagos reales aún no están habilitados." action={<button className="aa-admin-secondary" onClick={recargar} disabled={cargando}>Actualizar</button>}><section className="aa-admin-panel"><div className="aa-admin-toolbar"><label>Buscar<input value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Número, nombre o correo"/></label><label>Estado<select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos</option>{['Pendiente de pago','Confirmado','En preparación','Enviado','Entregado','Cancelado'].map(e=><option key={e}>{e}</option>)}</select></label></div>{error&&<p role="alert" className="aa-admin-error">{error}</p>}{cargando?<p>Cargando pedidos…</p>:datos&&<>{pedidos.map(p=><Pedido key={`${p.id}-${p.estado}-${p.codigoSeguimiento}`} p={p} admin={admin} recargar={recargar}/>)}{!pedidos.length&&<p>No hay pedidos que coincidan.</p>}</>}</section></AdminLayout>}
