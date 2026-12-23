import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AceptacionCompra from '../components/AceptacionCompra'
import { VERSION_CONDICIONES } from '../utils/condicionesCompra'
import AccesoInvitado from '../components/AccesoInvitado'
import { CabeceraCompra, AvisoPrueba } from '../components/CheckoutPresentacion'
import useCarritoVerificado from '../hooks/useCarritoVerificado'
import { obtenerCarrito, verificarCarrito, calcularSubtotal, formatearCLP, vaciarCarrito } from '../services/carritoService'
import { obtenerProductos } from '../services/productosService'
import { obtenerTarifasActivas, cotizarEnvio } from '../services/enviosService'
import { leerSolicitud, asegurarSolicitud, retirarSolicitud } from '../services/pedidosService'
import { comprobarInvitado, crearPedidoInvitado, recuperarPedidoInvitado } from '../services/invitadosService'
import { regionesComunas } from '../data/regiones'
import { codigosRegiones as codigos } from '../utils/datosDespacho'

function Despacho({ identidad, caducar }) {
  const cuenta=`invitado-${identidad.id}`
  const [form,setForm]=useState({nombre:'',telefono:'',region:'',comuna:'',direccion:'',cupon:''})
  const [tarifas,setTarifas]=useState(null),[intento,setIntento]=useState(0),[errorTarifas,setErrorTarifas]=useState('')
  const [error,setError]=useState(''),[ocupado,setOcupado]=useState(false),[pedido,setPedido]=useState(null),[incierto,setIncierto]=useState(()=>!!leerSolicitud(cuenta))
  const [aceptadas,setAceptadas]=useState(false)
  const bloqueo=useRef(false),montado=useRef(false)
  const {carrito,filas,cargando,error:errorCarrito,recargar}=useCarritoVerificado()
  useEffect(()=>{montado.current=true;return()=>{montado.current=false}},[])
  useEffect(()=>{let vigente=true;setErrorTarifas('');obtenerTarifasActivas().then(t=>{if(vigente)setTarifas(t)}).catch(e=>{if(vigente)setErrorTarifas(e.message)});return()=>{vigente=false}},[intento])
  useEffect(()=>{if(tarifas&&form.region&&!tarifas.some(t=>t.regionCodigo===form.region))setForm(f=>({...f,region:'',comuna:''}))},[tarifas,form.region])
  const tarifa=tarifas?.find(t=>t.regionCodigo===form.region)
  const comunas=regionesComunas[codigos.indexOf(form.region)]?.comunas??[]
  const listo=!cargando&&!errorCarrito&&filas.length>0&&filas.every(p=>p.disponible)&&!!tarifa&&!incierto&&aceptadas
  const campo=e=>{const {name,value}=e.target;setForm(f=>({...f,[name]:value,...(name==='region'?{comuna:''}:{})}))}
  function comprobarRespuesta(p){if(!p?.id||p.usuarioId!==null||p.clienteCorreo!==identidad.correo)throw new Error('El servidor no devolvió una reserva válida.')}
  async function operar(fn){if(bloqueo.current)return;bloqueo.current=true;setOcupado(true);setError('');try{await fn()}catch(e){if(montado.current){if(e.status===401)caducar();else setError(e.message||'No se pudo completar la reserva.')}}finally{bloqueo.current=false;if(montado.current)setOcupado(false)}}
  async function recuperar(){await operar(async()=>{const clave=leerSolicitud(cuenta);if(!clave){setIncierto(false);return}await comprobarInvitado(identidad);let p;try{p=await recuperarPedidoInvitado(clave)}catch(e){if(e.status===404){await comprobarInvitado(identidad);if(montado.current){setIncierto(false);setError('No se encontró la reserva. Puedes reintentar con la misma solicitud.')}return}throw e}await comprobarInvitado(identidad);if(!montado.current)return;comprobarRespuesta(p);retirarSolicitud(cuenta,clave);setPedido(p)})}
  async function reservar(e){e.preventDefault();if(!listo)return;await operar(async()=>{
    if(!form.nombre.trim()||!form.direccion.trim()||!comunas.includes(form.comuna))throw new Error('Completa los datos de despacho.')
    const actual=obtenerCarrito();if(JSON.stringify(actual)!==JSON.stringify(carrito))throw new Error('El carrito cambió. Revisa tu selección.')
    const [productos,envio]=await Promise.all([obtenerProductos(),cotizarEnvio(form.region)])
    const nuevas=verificarCarrito(actual,productos)
    if(nuevas.some((p,i)=>!p.disponible||Number(p.precio)!==Number(filas[i]?.precio))){recargar();throw new Error('Cambió el precio o disponibilidad. Revisa el carrito.')}
    if(Number(envio.costo)!==Number(tarifa.costo)){setTarifas(null);setIntento(i=>i+1);throw new Error('Cambió la tarifa. Revisa el nuevo total.')}
    await comprobarInvitado(identidad);if(!montado.current)return
    if(JSON.stringify(obtenerCarrito())!==JSON.stringify(actual))throw new Error('El carrito cambió. Revisa tu selección.')
    const clave=asegurarSolicitud(cuenta)
    try{
      const p=await crearPedidoInvitado({cliente:{nombre:form.nombre,correo:identidad.correo,telefono:form.telefono},envio:{region:form.region,comuna:form.comuna,direccion:form.direccion},productos:nuevas,cupon:form.cupon,condicionesAceptadas:aceptadas,versionCondiciones:VERSION_CONDICIONES},clave)
      await comprobarInvitado(identidad);if(!montado.current)return;comprobarRespuesta(p)
      if(JSON.stringify(obtenerCarrito())===JSON.stringify(actual))vaciarCarrito()
      retirarSolicitud(cuenta,clave);setPedido(p)
    }catch(e){if(montado.current&&(!e.status||e.status===409||e.status===401||e.status>=500))setIncierto(true);throw e}
  })}
  if(pedido)return <Navigate to={`/pago/invitado/${pedido.id}`} replace/>
  if(incierto)return <section className="aa-form-panel"><h2>Comprobar solicitud de compra</h2><p>Verifica la reserva anterior antes de volver a intentar. No crearemos una reserva duplicada.</p>{error&&<p role="alert">{error}</p>}<button className="aa-btn aa-btn-primary" disabled={ocupado} onClick={recuperar}>Recuperar mi pedido</button> <Link to="/pedidos-invitado">Mis pedidos de invitado</Link></section>
  if(!carrito.length)return <section className="aa-form-panel"><p>Tu carrito está vacío.</p><Link to="/productos">Explorar tienda</Link> · <Link to="/pedidos-invitado">Mis pedidos de invitado</Link></section>
  if(cargando)return <p role="status">Comprobando carrito…</p>
  if(errorCarrito)return <section className="aa-form-panel"><p role="alert">{errorCarrito}</p><button onClick={recargar}>Reintentar</button></section>
  const subtotal=calcularSubtotal(filas)
  return <form className="aa-cart-layout" onSubmit={reservar}>
    <section className="aa-form-panel"><h2>Datos de contacto y despacho</h2><p>Despacho a domicilio con Blue Express.</p><fieldset className="aa-form aa-checkout-fields" disabled={ocupado}>
      <label htmlFor="guest-nombre">Nombre completo</label><input id="guest-nombre" name="nombre" required maxLength={150} autoComplete="name" value={form.nombre} onChange={campo}/>
      <label htmlFor="guest-correo">Correo verificado</label><input id="guest-correo" type="email" readOnly value={identidad.correo}/>
      <label htmlFor="guest-telefono">Teléfono (opcional)</label><input id="guest-telefono" name="telefono" type="tel" maxLength={20} autoComplete="tel" value={form.telefono} onChange={campo}/>
      <label htmlFor="guest-region">Región</label><select className="aa-input" id="guest-region" name="region" required value={form.region} onChange={campo}><option value="">Selecciona una región</option>{(tarifas??[]).map(t=><option key={t.regionCodigo} value={t.regionCodigo}>{t.regionNombre} — {formatearCLP(t.costo)}</option>)}</select>
      {errorTarifas&&<><p role="alert">{errorTarifas}</p><button type="button" onClick={()=>setIntento(i=>i+1)}>Reintentar tarifas</button></>}
      <label htmlFor="guest-comuna">Comuna</label><select className="aa-input" id="guest-comuna" name="comuna" required disabled={!tarifa} value={form.comuna} onChange={campo}><option value="">Selecciona una comuna</option>{comunas.map(c=><option key={c}>{c}</option>)}</select>
      <label htmlFor="guest-direccion">Dirección</label><input id="guest-direccion" name="direccion" required maxLength={300} autoComplete="street-address" value={form.direccion} onChange={campo}/>
      <label htmlFor="guest-cupon">Cupón (opcional)</label><input id="guest-cupon" name="cupon" maxLength={20} value={form.cupon} onChange={campo}/><small>Los cupones limitados por cliente requieren una cuenta registrada.</small>
    </fieldset></section>
    <aside className="aa-form-panel aa-cart-summary"><h2>Resumen de compra</h2><ul className="aa-order-items">{filas.map(p=><li key={p.id}><span>{p.nombre} × {p.cantidad}</span><strong>{formatearCLP(p.precio*p.cantidad)}</strong></li>)}</ul><dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{formatearCLP(subtotal)}</dd></div><div><dt>Despacho</dt><dd>{tarifa?formatearCLP(tarifa.costo):'Por calcular'}</dd></div><div><dt>Estimado sin cupón</dt><dd>{tarifa?formatearCLP(subtotal+Number(tarifa.costo)):'Por calcular'}</dd></div></dl>{error&&<p role="alert" className="aa-form-error">{error}</p>}<AceptacionCompra aceptadas={aceptadas} cambiar={setAceptadas} ocupado={ocupado}/><button className="aa-btn aa-btn-primary" disabled={!listo||ocupado}>{ocupado?'Preparando compra…':'Continuar al pago'}</button><Link to="/carrito" className="aa-btn aa-btn-outline">Volver al carrito</Link><Link to="/pedidos-invitado">Mis pedidos de invitado</Link></aside>
  </form>
}
export default function CheckoutInvitado(){return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page aa-checkout-commercial"><CabeceraCompra paso={2} titulo="Compra como invitado" texto="Compra sin crear una cuenta."/><AvisoPrueba/>{import.meta.env.DEV?<AccesoInvitado>{(identidad,caducar)=><Despacho key={identidad.id} identidad={identidad} caducar={caducar}/>}</AccesoInvitado>:<p role="alert">Las compras de prueba solo están disponibles en desarrollo.</p>}</main><Footer/></div>}
