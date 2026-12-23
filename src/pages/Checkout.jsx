import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { CabeceraCompra, AvisoPrueba } from '../components/CheckoutPresentacion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AceptacionCompra from '../components/AceptacionCompra'
import { VERSION_CONDICIONES } from '../utils/condicionesCompra'
import useCarritoVerificado from '../hooks/useCarritoVerificado'
import { obtenerSesion } from '../services/sesionService'
import { obtenerCarrito, verificarCarrito, calcularSubtotal, formatearCLP, vaciarCarrito } from '../services/carritoService'
import { obtenerProductos } from '../services/productosService'
import { obtenerTarifasActivas, cotizarEnvio } from '../services/enviosService'
import { crearPedido, leerSolicitud, asegurarSolicitud, retirarSolicitud, recuperarPedido } from '../services/pedidosService'
import { regionesComunas } from '../data/regiones'
import '../styles/alma.css'
import { codigosRegiones as codigos, datosDespachoGuardados } from '../utils/datosDespacho'
const dinero=v=>formatearCLP(Number(v??0))
export default function Checkout(){
  const [sesion,setSesion]=useState(obtenerSesion)
  const [form,setForm]=useState(()=>({nombre:[sesion?.nombre,sesion?.apellidos].filter(Boolean).join(' '),correo:sesion?.correo??'',telefono:sesion?.telefono??'',...datosDespachoGuardados(sesion),cupon:''}))
  const [tarifas,setTarifas]=useState(null),[errorTarifas,setErrorTarifas]=useState(''),[intento,setIntento]=useState(0)
  const [error,setError]=useState(''),[ocupado,setOcupado]=useState(false),[pedido,setPedido]=useState(null),[incierto,setIncierto]=useState(()=>Boolean(leerSolicitud(sesion?.id)))
  const [aceptadas,setAceptadas]=useState(false)
  const bloqueo=useRef(false)
  const {carrito,filas,cargando,error:errorCarrito,recargar}=useCarritoVerificado()
  useEffect(()=>{const actualizar=()=>setSesion(obtenerSesion());window.addEventListener('sesionActualizada',actualizar);return()=>window.removeEventListener('sesionActualizada',actualizar)},[])
  useEffect(()=>{setIncierto(Boolean(leerSolicitud(sesion?.id)));setPedido(null);setAceptadas(false)},[sesion?.id])
  useEffect(()=>{let vigente=true;obtenerTarifasActivas().then(t=>{if(vigente)setTarifas(t)}).catch(e=>{if(vigente)setErrorTarifas(e.message)});return()=>{vigente=false}},[intento])
  useEffect(()=>{if(tarifas && form.region && !tarifas.some(t=>t.regionCodigo===form.region))setForm(f=>({...f,region:'',comuna:''}))},[tarifas,form.region])
  const tarifa=tarifas?.find(t=>t.regionCodigo===form.region)
  const comunas=regionesComunas[codigos.indexOf(form.region)]?.comunas??[]
  const subtotal=calcularSubtotal(filas)
  const listo=import.meta.env.DEV&&sesion?.tipoUsuario==='Cliente'&&!cargando&&!errorCarrito&&filas.length>0&&filas.every(p=>p.disponible)&&!!tarifa&&!incierto&&aceptadas
  const campo=e=>{const {name,value}=e.target;setForm(f=>({...f,[name]:value,...(name==='region'?{comuna:''}:{})}))}
  async function comprobarReserva(){
    if(bloqueo.current||!sesion?.id)return
    const cuenta=sesion.id,clave=leerSolicitud(cuenta)
    if(!clave){setIncierto(false);return}
    bloqueo.current=true;setOcupado(true);setError('')
    try{
      const resultado=await recuperarPedido(clave)
      if(obtenerSesion()?.id!==cuenta)return
      if(!resultado?.id||resultado.usuarioId!==cuenta)throw new Error('No se recibió un pedido válido.')
      retirarSolicitud(cuenta,clave)
      // No vaciar un carrito que pudo haber cambiado tras la pérdida de conexión.
      setPedido(resultado)
    }catch(err){
      if(obtenerSesion()?.id!==cuenta)return
      if(err.status===404){setIncierto(false);setError('Aún no encontramos el pedido. Puedes continuar con la misma solicitud sin duplicar una reserva.')}
      else setError(err.message||'No se pudo recuperar el pedido. Inténtalo nuevamente.')
    }finally{bloqueo.current=false;setOcupado(false)}
  }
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
      const clave=asegurarSolicitud(sesion.id)
      enviado=true
      const resultado=await crearPedido({cliente:{nombre:form.nombre,correo:form.correo,telefono:form.telefono},envio:{region:form.region,comuna:form.comuna,direccion:form.direccion},productos:nuevas,cupon:form.cupon,condicionesAceptadas:aceptadas,versionCondiciones:VERSION_CONDICIONES},clave)
      if(obtenerSesion()?.id!==sesion.id)return
      if(!resultado?.id||resultado.usuarioId!==sesion.id)throw new Error('No se recibió un pedido válido.')
      // Primero quitar el carrito correspondiente; mantener la clave si falla ese paso.
      if(JSON.stringify(obtenerCarrito())===JSON.stringify(actual))vaciarCarrito()
      retirarSolicitud(sesion.id,clave)
      setPedido(resultado)
    }catch(err){if(obtenerSesion()?.id===sesion?.id){setError(err.message||'No se pudo registrar la reserva.');if(enviado&&(!err.status||err.status===409||err.status>=500))setIncierto(true)}}finally{bloqueo.current=false;setOcupado(false)}
  }
  if(pedido) return <Navigate to={`/pago/${pedido.id}`} replace/>
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page aa-checkout-commercial">
    <CabeceraCompra paso={2} titulo="Datos de despacho" texto="Completa tus datos para continuar al pago."/><AvisoPrueba/>
    {!import.meta.env.DEV?<p role="alert">La reserva de prueba solo está disponible en el servidor de desarrollo.</p>:!sesion?<section className="aa-form-panel"><h2>Elige cómo continuar</h2><p>Tu selección se conservará. Puedes comprar con tu cuenta o verificar tu correo como invitado.</p><p><Link className="aa-btn aa-btn-primary" to="/checkout/invitado">Comprar como invitado</Link> <Link to="/pedidos-invitado" className="aa-text-link">Consultar pedidos de invitado</Link></p><Link className="aa-btn aa-btn-primary" to="/login">Iniciar sesión</Link> <Link className="aa-btn aa-btn-outline" to="/registro">Crear cuenta</Link></section>:sesion.tipoUsuario!=='Cliente'?<p role="alert">Utiliza una cuenta Cliente para realizar pedidos de prueba.</p>:incierto?<section className="aa-form-panel"><h2>Comprobar solicitud de compra</h2><p>No generaremos otra reserva mientras comprobamos el intento anterior. Si existe un pedido, podrás abrirlo; tu carrito se conservará para que lo revises.</p>{error&&<p role="alert" className="aa-form-error">{error}</p>}<button type="button" className="aa-btn aa-btn-primary" onClick={comprobarReserva} disabled={ocupado}>{ocupado?'Comprobando…':'Recuperar mi pedido'}</button> <Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>:carrito.length===0?<section className="aa-form-panel"><p>Tu carrito está vacío.</p><Link to="/productos" className="aa-btn aa-btn-primary">Explorar tienda</Link></section>:cargando?<p role="status">Comprobando carrito…</p>:errorCarrito?<><p role="alert" className="aa-form-error">{errorCarrito}</p><button className="aa-btn aa-btn-outline" onClick={recargar}>Reintentar</button></>:<form className="aa-cart-layout" onSubmit={reservar}>
      <section className="aa-form-panel"><h2>Datos de contacto y despacho</h2><p>Despacho a domicilio con Blue Express. La tarifa de la tienda se calcula según la región seleccionada.</p><fieldset disabled={ocupado||incierto} className="aa-form aa-checkout-fields"><label htmlFor="nombre">Nombre completo</label><input id="nombre" name="nombre" required maxLength={150} autoComplete="name" value={form.nombre} onChange={campo}/><label htmlFor="correo">Correo de contacto</label><input id="correo" name="correo" type="email" required maxLength={100} autoComplete="email" value={form.correo} onChange={campo}/><label htmlFor="telefono">Teléfono (opcional)</label><input id="telefono" name="telefono" type="tel" maxLength={20} autoComplete="tel" value={form.telefono} onChange={campo}/>
      <label htmlFor="region">Región</label><select className="aa-input" id="region" name="region" required value={form.region} onChange={campo}><option value="">Selecciona una región</option>{(tarifas??[]).map(t=><option key={t.regionCodigo} value={t.regionCodigo}>{t.regionNombre} — {dinero(t.costo)}</option>)}</select>{tarifas===null&&!errorTarifas&&<small>Cargando tarifas…</small>}{tarifas?.length===0&&<p role="status">No hay regiones habilitadas para despacho.</p>}{errorTarifas&&<><p role="alert" className="aa-form-error">{errorTarifas}</p><button type="button" className="aa-btn aa-btn-outline" onClick={()=>{setErrorTarifas('');setTarifas(null);setIntento(i=>i+1)}}>Reintentar tarifas</button></>}
      <label htmlFor="comuna">Comuna</label><select className="aa-input" id="comuna" name="comuna" required disabled={!tarifa} value={form.comuna} onChange={campo}><option value="">Selecciona una comuna</option>{comunas.map(c=><option key={c}>{c}</option>)}</select><label htmlFor="direccion">Dirección de despacho</label><input id="direccion" name="direccion" required maxLength={300} autoComplete="street-address" value={form.direccion} onChange={campo}/><label htmlFor="cupon">Cupón (opcional)</label><input id="cupon" name="cupon" maxLength={20} value={form.cupon} onChange={campo}/><small>El descuento se aplicará al confirmar el resumen de compra.</small></fieldset></section>
      <aside className="aa-form-panel aa-cart-summary"><h2>Resumen de compra</h2><ul className="aa-order-items">{filas.map(p=><li key={p.id}><span>{p.nombre} × {p.cantidad}</span><strong>{dinero(Number(p.precio)*p.cantidad)}</strong></li>)}</ul><dl className="aa-order-totals"><div><dt>Subtotal</dt><dd>{dinero(subtotal)}</dd></div><div><dt>Despacho</dt><dd>{tarifa?dinero(tarifa.costo):'Por calcular'}</dd></div><div><dt>Estimado sin cupón</dt><dd>{tarifa?dinero(subtotal+Number(tarifa.costo)):'Por calcular'}</dd></div></dl>{!filas.every(p=>p.disponible)&&<p className="aa-form-error">Hay productos no disponibles. Vuelve al carrito.</p>}{error&&<p role="alert" className="aa-form-error">{error}</p>}<AceptacionCompra aceptadas={aceptadas} cambiar={setAceptadas} ocupado={ocupado}/><button className="aa-btn aa-btn-primary" type="submit" disabled={!listo||ocupado}>{ocupado?'Preparando compra…':'Continuar al pago'}</button><Link className="aa-btn aa-btn-outline" to="/carrito">Volver al carrito</Link><small>Revisa el total definitivo antes de pagar.</small></aside>
    </form>}
  </main><Footer/></div>
}
