import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import useCarritoVerificado from '../hooks/useCarritoVerificado'
import { obtenerSesion } from '../services/sesionService'
import { obtenerCarrito, verificarCarrito, calcularSubtotal, formatearCLP, vaciarCarrito } from '../services/carritoService'
import { obtenerProductos } from '../services/productosService'
import { obtenerTarifasActivas, cotizarEnvio } from '../services/enviosService'
import { crearPedido } from '../services/pedidosService'
import { regionesComunas } from '../data/regiones'
import '../styles/alma.css'
import { codigosRegiones as codigos, datosDespachoGuardados } from '../utils/datosDespacho'
const dinero=v=>formatearCLP(Number(v??0))
function Resumen({pedido:p}) {
  return <section className="aa-form-panel aa-order-receipt"><span className="aa-eyebrow">Reserva registrada · Prueba local</span><h1>Pedido #{p.id}</h1><p>Estado: <strong>{p.estado}</strong>. No se ha realizado ningún cobro.</p><dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{dinero(p.subtotal)}</dd></div><div><dt>Descuento{p.cupon?` (${p.cupon})`:''}</dt><dd>−{dinero(p.descuento)}</dd></div><div><dt>Despacho</dt><dd>{dinero(p.costoEnvio)}</dd></div><div><dt>Total del pedido</dt><dd>{dinero(p.total)}</dd></div></dl>{p.fechaExpiracion&&<p>Vencimiento de la reserva (hora de Chile): {String(p.fechaExpiracion).replace('T',' ').slice(0,16)}.</p>}<p>Puedes preparar el pago desde esta pantalla o recuperarlo desde Mis pedidos.</p><div className="aa-detail-actions"><Link to={`/pago/${p.id}`} className="aa-btn aa-btn-primary">Continuar al pago</Link><Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Ver mis pedidos</Link><Link to="/productos" className="aa-btn aa-btn-outline">Volver a la tienda</Link></div></section>
}
export default function Checkout(){
  const [sesion,setSesion]=useState(obtenerSesion)
  const [form,setForm]=useState(()=>({nombre:[sesion?.nombre,sesion?.apellidos].filter(Boolean).join(' '),correo:sesion?.correo??'',telefono:sesion?.telefono??'',...datosDespachoGuardados(sesion),cupon:''}))
  const [tarifas,setTarifas]=useState(null),[errorTarifas,setErrorTarifas]=useState(''),[intento,setIntento]=useState(0)
  const [error,setError]=useState(''),[ocupado,setOcupado]=useState(false),[pedido,setPedido]=useState(null),[incierto,setIncierto]=useState(false)
  const bloqueo=useRef(false)
  const {carrito,filas,cargando,error:errorCarrito,recargar}=useCarritoVerificado()
  useEffect(()=>{const actualizar=()=>setSesion(obtenerSesion());window.addEventListener('sesionActualizada',actualizar);return()=>window.removeEventListener('sesionActualizada',actualizar)},[])
  useEffect(()=>{let vigente=true;obtenerTarifasActivas().then(t=>{if(vigente)setTarifas(t)}).catch(e=>{if(vigente)setErrorTarifas(e.message)});return()=>{vigente=false}},[intento])
  useEffect(()=>{if(tarifas && form.region && !tarifas.some(t=>t.regionCodigo===form.region))setForm(f=>({...f,region:'',comuna:''}))},[tarifas,form.region])
  const tarifa=tarifas?.find(t=>t.regionCodigo===form.region)
  const comunas=regionesComunas[codigos.indexOf(form.region)]?.comunas??[]
  const subtotal=calcularSubtotal(filas)
  const listo=import.meta.env.DEV&&sesion?.tipoUsuario==='Cliente'&&!cargando&&!errorCarrito&&filas.length>0&&filas.every(p=>p.disponible)&&!!tarifa&&!incierto
  const campo=e=>{const {name,value}=e.target;setForm(f=>({...f,[name]:value,...(name==='region'?{comuna:''}:{})}))}
  async function reservar(e){
    e.preventDefault();if(bloqueo.current||!listo)return
    setError('')
    if(!comunas.includes(form.comuna)||!form.nombre.trim()||!form.direccion.trim()){setError('Completa los datos de despacho.');return}
    bloqueo.current=true;setOcupado(true)
    let enviado=false
    try{
      const actual=obtenerCarrito()
      if(JSON.stringify(actual)!==JSON.stringify(carrito)){throw new Error('El carrito cambió. Revisa tu selección antes de continuar.')}
      const [productos,envio]=await Promise.all([obtenerProductos(),cotizarEnvio(form.region)])
      const nuevas=verificarCarrito(actual,productos)
      if(nuevas.some((p,i)=>!p.disponible||Number(p.precio)!==Number(filas[i]?.precio))){recargar();throw new Error('Cambió el precio o la disponibilidad. Revisa el carrito antes de continuar.')}
      if(Number(envio.costo)!==Number(tarifa.costo)){setTarifas(null);setErrorTarifas('');setIntento(i=>i+1);throw new Error('La tarifa de despacho cambió. Revisa el nuevo total.')}
      if(obtenerSesion()?.id!==sesion.id||JSON.stringify(obtenerCarrito())!==JSON.stringify(actual))throw new Error('Cambió tu sesión o carrito. Revisa los datos.')
      enviado=true
      const resultado=await crearPedido({cliente:{nombre:form.nombre,correo:form.correo,telefono:form.telefono},envio:{region:form.region,comuna:form.comuna,direccion:form.direccion},productos:nuevas,cupon:form.cupon})
      if(!resultado?.id)throw new Error('No se recibió el identificador del pedido.')
      setPedido(resultado)
      if(JSON.stringify(obtenerCarrito())===JSON.stringify(actual))vaciarCarrito()
    }catch(err){setError(err.message||'No se pudo registrar la reserva.');if(enviado&&!err.status)setIncierto(true);else if(enviado&&err.status>=500)setIncierto(true)}finally{bloqueo.current=false;setOcupado(false)}
  }
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page">
    {pedido?<Resumen pedido={pedido}/>:<><nav className="aa-breadcrumb" aria-label="Ruta"><Link to="/carrito">Carrito</Link><span>/</span><span>Despacho</span></nav><span className="aa-eyebrow">Paso 2 · Pedido de prueba</span><h1>Prepara tu pedido</h1><p className="aa-message">Entorno de desarrollo: se registra el pedido y luego podrás pagar con Mercado Pago en modo de prueba. No se generan boletas tributarias.</p>
    {!import.meta.env.DEV?<p role="alert">La reserva de prueba solo está disponible en el servidor de desarrollo.</p>:!sesion?<section className="aa-form-panel"><h2>Inicia sesión para continuar</h2><p>Tu selección se conservará al ingresar.</p><Link className="aa-btn aa-btn-primary" to="/login">Iniciar sesión</Link> <Link className="aa-btn aa-btn-outline" to="/registro">Crear cuenta</Link></section>:sesion.tipoUsuario!=='Cliente'?<p role="alert">Utiliza una cuenta Cliente para realizar pedidos de prueba.</p>:carrito.length===0?<section className="aa-form-panel"><p>Tu carrito está vacío.</p><Link to="/productos" className="aa-btn aa-btn-primary">Explorar tienda</Link></section>:cargando?<p role="status">Comprobando carrito…</p>:errorCarrito?<><p role="alert" className="aa-form-error">{errorCarrito}</p><button className="aa-btn aa-btn-outline" onClick={recargar}>Reintentar</button></>:<form className="aa-cart-layout" onSubmit={reservar}>
      <section className="aa-form-panel"><h2>Datos de contacto y despacho</h2><fieldset disabled={ocupado||incierto} className="aa-form aa-checkout-fields"><label htmlFor="nombre">Nombre completo</label><input id="nombre" name="nombre" required maxLength={150} autoComplete="name" value={form.nombre} onChange={campo}/><label htmlFor="correo">Correo de contacto</label><input id="correo" name="correo" type="email" required maxLength={100} autoComplete="email" value={form.correo} onChange={campo}/><label htmlFor="telefono">Teléfono (opcional)</label><input id="telefono" name="telefono" type="tel" maxLength={20} autoComplete="tel" value={form.telefono} onChange={campo}/>
      <label htmlFor="region">Región</label><select className="aa-input" id="region" name="region" required value={form.region} onChange={campo}><option value="">Selecciona una región</option>{(tarifas??[]).map(t=><option key={t.regionCodigo} value={t.regionCodigo}>{t.regionNombre} — {dinero(t.costo)}</option>)}</select>{tarifas===null&&!errorTarifas&&<small>Cargando tarifas…</small>}{tarifas?.length===0&&<p role="status">No hay regiones habilitadas para despacho.</p>}{errorTarifas&&<><p role="alert" className="aa-form-error">{errorTarifas}</p><button type="button" className="aa-btn aa-btn-outline" onClick={()=>{setErrorTarifas('');setTarifas(null);setIntento(i=>i+1)}}>Reintentar tarifas</button></>}
      <label htmlFor="comuna">Comuna</label><select className="aa-input" id="comuna" name="comuna" required disabled={!tarifa} value={form.comuna} onChange={campo}><option value="">Selecciona una comuna</option>{comunas.map(c=><option key={c}>{c}</option>)}</select><label htmlFor="direccion">Dirección de despacho</label><input id="direccion" name="direccion" required maxLength={300} autoComplete="street-address" value={form.direccion} onChange={campo}/><label htmlFor="cupon">Cupón (opcional)</label><input id="cupon" name="cupon" maxLength={20} value={form.cupon} onChange={campo}/><small>El servidor validará el cupón al registrar la reserva.</small></fieldset></section>
      <aside className="aa-form-panel aa-cart-summary"><h2>Resumen del pedido</h2><ul className="aa-order-items">{filas.map(p=><li key={p.id}><span>{p.nombre} × {p.cantidad}</span><strong>{dinero(Number(p.precio)*p.cantidad)}</strong></li>)}</ul><dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{dinero(subtotal)}</dd></div><div><dt>Despacho</dt><dd>{tarifa?dinero(tarifa.costo):'Por calcular'}</dd></div><div><dt>Estimado sin cupón</dt><dd>{tarifa?dinero(subtotal+Number(tarifa.costo)):'Por calcular'}</dd></div></dl>{!filas.every(p=>p.disponible)&&<p className="aa-form-error">Hay productos no disponibles. Vuelve al carrito.</p>}{error&&<p role="alert" className="aa-form-error">{error}</p>}{incierto?<><p role="alert">No podemos confirmar si se registró el pedido. Consulta Mis pedidos antes de intentar otra reserva.</p><Link to="/mi-cuenta" className="aa-btn aa-btn-primary">Consultar mis pedidos</Link></>:<button className="aa-btn aa-btn-primary" type="submit" disabled={!listo||ocupado}>{ocupado?'Registrando…':'Revisar pedido y continuar al pago'}</button>}<Link className="aa-btn aa-btn-outline" to="/carrito">Volver al carrito</Link><small>El importe definitivo lo calcula Spring Boot. El pago se realiza exclusivamente en el ambiente de prueba.</small></aside>
    </form>}</>}
  </main><Footer/></div>
}
