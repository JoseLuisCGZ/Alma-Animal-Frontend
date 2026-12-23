import { confirmarOperacion } from '../components/ModalConfirmacion'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AccesoInvitado from '../components/AccesoInvitado'
import RutaProtegida from '../components/RutaProtegida'
import PagoPedido from './PagoPedido'
import { AvisoPrueba, CabeceraCompra, SeguimientoBlueExpress } from '../components/CheckoutPresentacion'
import { MetodoMercadoPago, ResultadoCompra, ResumenPago, AccionesCompraFinal } from '../components/PagoPresentacion'
import { comprobarInvitado, listarPedidosInvitado, obtenerPedidoInvitado, pagoInvitado, idInvitadoValido } from '../services/invitadosService'
import { obtenerSesion, suscribirSesion } from '../services/sesionService'
import { enlaceCheckout } from '../services/pagosService'
import { formatearCLP } from '../services/carritoService'
const pendiente='Pendiente de pago'
const confirmados=['Confirmado','En preparación','Enviado','Entregado']
const retornoMP=search=>['collection_id','collection_status','payment_id','status','order_id','merchant_order_id','external_reference'].some(n=>new URLSearchParams(search).has(n))

function Lista({identidad,caducar}){
  const [pedidos,setPedidos]=useState(null),[error,setError]=useState(''),[intento,setIntento]=useState(0)
  useEffect(()=>{let vigente=true;let ocupado=false
    async function cargar(){if(!vigente||ocupado)return;ocupado=true;try{await comprobarInvitado(identidad);const datos=await listarPedidosInvitado();await comprobarInvitado(identidad);if(!Array.isArray(datos)||datos.some(p=>p.usuarioId!==null||p.clienteCorreo!==identidad.correo))throw new Error('No se recibieron pedidos válidos.');if(vigente){setPedidos(datos);setError('')}}catch(e){if(vigente){setPedidos(null);if(e.status===401)caducar();else setError(e.message)}}finally{ocupado=false}}
    cargar();window.addEventListener('focus',cargar);const timer=window.setInterval(cargar,30000);return()=>{vigente=false;window.removeEventListener('focus',cargar);window.clearInterval(timer)}
  },[identidad,intento])
  return <section className="aa-form-panel"><h2>Tus pedidos recientes</h2>{error?<><p role="alert">{error}</p><button onClick={()=>setIntento(i=>i+1)}>Reintentar</button></>:pedidos===null?<p role="status">Consultando pedidos…</p>:!pedidos.length?<p>No tienes pedidos de invitado con este correo.</p>:<>{pedidos.map(p=><article key={p.id} className="aa-cart-row"><div><strong>Pedido #{p.id}</strong><p>{p.estado} · {formatearCLP(p.total)}</p><SeguimientoBlueExpress pedido={p}/><Link className="aa-btn aa-btn-outline" to={`/pago/invitado/${p.id}`}>Ver pedido</Link></div></article>)}</>}<Link to="/productos">Volver a la tienda</Link></section>
}

function Gestion({id,identidad,caducar,retorno}){
  const [pedido,setPedido]=useState(null),[pago,setPago]=useState(null),[error,setError]=useState(''),[ocupado,setOcupado]=useState(''),[cargando,setCargando]=useState(true),[incierto,setIncierto]=useState(false)
  const bloqueo=useRef(false),montado=useRef(false),revisado=useRef(false)
  useEffect(()=>{montado.current=true;return()=>{montado.current=false}},[])
  async function ejecutar(accion){
    if(bloqueo.current)return
    if(accion==='cancelar'&&!(await confirmarOperacion({titulo:'¿Solicitar cancelación?',mensaje:'El stock solo se libera cuando el servidor confirme la cancelación.',accion:'Solicitar cancelación',peligro:true})))return
    bloqueo.current=true;setOcupado(accion||'consulta');setError('')
    try{
      await comprobarInvitado(identidad);if(!montado.current)return
      let p=await obtenerPedidoInvitado(id)
      if(p.clienteCorreo!==identidad.correo)throw new Error('No encontramos este pedido.')
      let estado=null
      if(p.estado===pendiente){
        estado=await pagoInvitado(id,accion)
        // En el retorno no crear pagos. Solo sincronizar una orden existente.
        if(!accion&&retorno&&!revisado.current&&estado){revisado.current=true;estado=await pagoInvitado(id,'sincronizar')}
        if(estado)p={...p,estado:estado.estadoPedido??p.estado}
      }
      await comprobarInvitado(identidad);if(!montado.current)return
      setPedido(p);setPago(estado);setIncierto(false)
      const destino=accion==='iniciar'?enlaceCheckout(estado):null
      if(destino)window.location.assign(destino)
    }catch(e){if(montado.current){if(e.status===401){caducar();return}setIncierto(true);setError(e.message||'No se pudo verificar el pedido. No vuelvas a pagar sin comprobar su estado.');if(e.status===404||e.status===403){setPedido(null);setPago(null)}}}
    finally{bloqueo.current=false;if(montado.current){setOcupado('');setCargando(false)}}
  }
  useEffect(()=>{ejecutar();const revisar=()=>ejecutar();const timer=window.setInterval(revisar,10000);window.addEventListener('focus',revisar);return()=>{window.clearInterval(timer);window.removeEventListener('focus',revisar)}},[id,identidad])
  if(cargando)return <p role="status">Comprobando tu pedido…</p>
  if(!pedido)return <section className="aa-form-panel"><p role="alert">{error||'No se encontró el pedido.'}</p><button className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar()}>Reintentar</button> <Link to="/pedidos-invitado">Mis pedidos de invitado</Link></section>
  const confirmado=confirmados.includes(pedido.estado),cancelado=pedido.estado==='Cancelado',activo=pedido.estado===pendiente
  const enlace=!incierto&&enlaceCheckout(pago)
  const nuevo=activo&&!retorno&&!pago&&!incierto
  const continuar=activo&&!retorno&&!!enlace
  const recuperar=activo&&!retorno&&!incierto&&pago?.estadoPago==='iniciando'
  const titulo=confirmado?'¡Gracias por tu compra!':cancelado?'Compra cancelada':nuevo?'Finaliza tu compra':'Estamos verificando tu pago'
  return <>
    <CabeceraCompra paso={confirmado?4:3} titulo={titulo} texto={confirmado?'Tu compra quedó registrada correctamente.':cancelado?'Este pedido ya no está activo.':nuevo?'Revisa el resumen y elige cómo continuar.':'Consulta el estado de tu compra antes de volver a pagar.'}/>
    <AvisoPrueba/>
    <div className="aa-checkout-payment-grid">
      <section className="aa-form-panel aa-checkout-method">
        {confirmado||cancelado?<ResultadoCompra pedido={pedido} confirmado={confirmado} cancelado={cancelado}/>:nuevo||continuar?<>
          <MetodoMercadoPago/>
          <p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')}</p>
        </>:<div className="aa-checkout-result" role="status">
          <span aria-hidden="true">◷</span><h2>{activo?'Esperamos la confirmación de tu pago':'Estado de tu compra'}</h2>
          <p>{pago?.estadoPago==='revision'?'El proveedor presenta una discrepancia. No vuelvas a pagar.':incierto?'Verifica el pago antes de reintentar.':activo?'Consulta el estado del pago antes de continuar.':'Consulta tus pedidos para más información.'}</p>
          <p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')} · {pedido.estado}</p>
        </div>}
        {error&&<p role="alert" className="aa-form-error">{error}</p>}
        {ocupado&&<p role="status">{ocupado==='iniciar'?'Preparando tu pago…':ocupado==='cancelar'?'Comprobando cancelación…':'Comprobando estado…'}</p>}
        {activo&&<details className="aa-checkout-help" open={!nuevo&&!continuar?true:undefined}><summary>¿Necesitas ayuda con tu pago?</summary><p>Consulta el estado de este mismo pedido antes de repetir una compra.</p>
          <div className="aa-detail-actions"><button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar(pago?'sincronizar':undefined)}>Verificar estado</button>{pago&&!incierto&&<button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar('cancelar')}>Solicitar cancelación</button>}</div>
        </details>}
        <SeguimientoBlueExpress pedido={pedido}/>
      </section>
      <ResumenPago pedido={pedido} confirmado={confirmado}>
        {nuevo&&<button type="button" className="aa-btn aa-btn-primary aa-checkout-pay" disabled={!!ocupado} onClick={()=>ejecutar('iniciar')}>Pagar {formatearCLP(pedido.total)} →</button>}
        {continuar&&<button type="button" className="aa-btn aa-btn-primary aa-checkout-pay" disabled={!!ocupado} onClick={()=>ejecutar('iniciar')}>Continuar al pago existente</button>}
        {recuperar&&<button type="button" className="aa-btn aa-btn-outline aa-checkout-pay" disabled={!!ocupado} onClick={()=>ejecutar('iniciar')}>Recuperar enlace de pago</button>}
        {confirmado||cancelado?<AccionesCompraFinal invitado cancelado={cancelado}/>:<><Link to="/pedidos-invitado" className="aa-text-link aa-checkout-account">Ver mis pedidos de invitado</Link><Link to="/productos" className="aa-btn aa-btn-outline aa-checkout-pay">Volver a la tienda</Link></>}
      </ResumenPago>
    </div>
  </>
}
function Marco({titulo,children}){return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page aa-checkout-commercial">{titulo&&<><CabeceraCompra paso={3} titulo={titulo}/><AvisoPrueba/></>}{import.meta.env.DEV?children:<p role="alert">Las compras de prueba solo están disponibles en desarrollo.</p>}</main><Footer/></div>}
export default function PedidosInvitado(){return <Marco titulo="Mis pedidos de invitado"><AccesoInvitado>{(i,c)=><Lista key={i.id} identidad={i} caducar={c}/>}</AccesoInvitado></Marco>}
export function PagoInvitado(){const {id}=useParams();const {search}=useLocation();return <Marco>{idInvitadoValido(id)?<AccesoInvitado>{(i,c)=><Gestion key={`${i.id}:${id}:${search}`} id={id} identidad={i} caducar={c} retorno={retornoMP(search)}/>}</AccesoInvitado>:<p role="alert">Identificador de pedido inválido.</p>}</Marco>}
// Mercado Pago vuelve a /pago/:id. Para cuentas se conserva la protección de rol.
export function RetornoPago(){const cuenta=useSyncExternalStore(suscribirSesion,obtenerSesion);return !import.meta.env.DEV||cuenta?<RutaProtegida rolesPermitidos={['Cliente']}><PagoPedido/></RutaProtegida>:<PagoInvitado/>}
