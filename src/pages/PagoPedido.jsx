import { confirmarOperacion } from '../components/ModalConfirmacion'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { obtenerSesion } from '../services/sesionService'
import { obtenerMisPedidos } from '../services/pedidosService'
import { iniciarPago, sincronizarPago, cancelarPago, enlaceCheckout, consultarEstadoPago } from '../services/pagosService'
import { formatearCLP } from '../services/carritoService'
import '../styles/alma.css'
import { CabeceraCompra, TotalesCompra, AvisoPrueba } from '../components/CheckoutPresentacion'

const dinero = v => formatearCLP(Number(v ?? 0))
const pendiente = 'Pendiente de pago'
const estadosConfirmados = ['Confirmado', 'En preparación', 'Enviado', 'Entregado']


function esRetornoMercadoPago(busqueda) {
  const parametros = new URLSearchParams(busqueda)
  return ['collection_id', 'collection_status', 'payment_id', 'status',
    'order_id', 'merchant_order_id', 'external_reference'].some(nombre => parametros.has(nombre))
}

function EstadoVerificacion({ consultando = false, referencia }) {
  return <div className="aa-checkout-result" role="status" aria-live="polite">
    <span aria-hidden="true">
      {consultando ? <span className="spinner-border spinner-border-sm" style={{ width: '1.65rem', height: '1.65rem' }}/> :
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>}
    </span>
    <h2>{consultando ? 'Estamos verificando tu pago' : 'Esperamos la confirmación de tu pago'}</h2>
    <p>{consultando ? 'Estamos comprobando el estado de tu compra con Mercado Pago.' : 'Aún no tenemos una confirmación definitiva. Actualizaremos esta pantalla cuando el servidor reciba el resultado.'}</p>
    <p>No necesitas volver a pagar ni crear otro pedido.</p>
    <p className="aa-checkout-reference">Referencia: #{String(referencia).padStart(6,'0')}</p>
  </div>
}

function GestionPago({ id, usuarioId, retorno }) {
  const [pedido, setPedido] = useState(null)
  const [pago, setPago] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState('')
  const [intento, setIntento] = useState(0)
  const [consultaIncierta, setConsultaIncierta] = useState(false)
  const bloqueo = useRef(false)
  const revision = useRef(0)
  const montado = useRef(false)
  useEffect(() => { montado.current = true; return () => { montado.current = false } }, [])
  useEffect(() => {
    let vigente = true
    const sesionVigente = () => vigente && obtenerSesion()?.id === usuarioId
    async function cargarPedido() {
      try {
        setConsultaIncierta(false)
        const lista = await obtenerMisPedidos()
        if (!sesionVigente()) return
        const propio = lista.find(p => String(p.id) === id)
        if (!propio) {
          setError('No encontramos este pedido en tu cuenta.')
          setPedido(null)
          return
        }

        let actualizado = propio

        if (propio.estado === pendiente) {
          try {
            const existente = await consultarEstadoPago(id)
            if (!sesionVigente()) return
            setPago(existente)
            if (existente) {
              actualizado = { ...propio, estado: existente.estadoPedido ?? propio.estado }
              if (actualizado.estado === pendiente) {
                const resultado = await sincronizarPago(id)
                if (!sesionVigente()) return
                setPago(resultado)
                actualizado = { ...propio, estado: resultado.estadoPedido ?? propio.estado }
              }
            }
          } catch {
            if (!sesionVigente()) return
            setConsultaIncierta(true)
            setError('No pudimos verificar el pago en este momento. Seguiremos consultando su estado.')
          }
        }
        if (sesionVigente()) setPedido(actualizado)
      } catch (e) {
        if (sesionVigente()) setError(e.message || 'No se pudo consultar el pedido.')
      } finally {
        if (sesionVigente()) setCargando(false)
      }
    }
    cargarPedido()
    return () => { vigente = false }
  }, [id, usuarioId, intento, retorno])


  useEffect(() => {
    if (pedido?.estado !== pendiente) return
    let vigente = true
    let consultando = false
    async function actualizar() {
      if (!vigente || consultando || bloqueo.current || obtenerSesion()?.id !== usuarioId) return
      consultando = true
      const version = revision.current
      try {
        const [lista, estadoPago] = await Promise.all([obtenerMisPedidos(), consultarEstadoPago(id)])
        if (!vigente || bloqueo.current || version !== revision.current || obtenerSesion()?.id !== usuarioId) return
        const propio = lista.find(p => String(p.id) === id)
        if (propio) { setPedido(actual => actual?.estado === pendiente ? { ...propio, estado: estadoPago?.estadoPedido ?? propio.estado } : actual); setPago(estadoPago) }
      } catch { /* La consulta manual sigue disponible ante un fallo temporal. */ }
      finally { consultando = false }
    }
    actualizar()
    const timer = window.setInterval(actualizar, 5000)
    window.addEventListener('focus', actualizar)
    return () => { vigente = false; window.clearInterval(timer); window.removeEventListener('focus', actualizar) }
  }, [pedido?.estado, id, usuarioId])

  async function ejecutar(accion) {
    if (bloqueo.current || !pedido || obtenerSesion()?.id !== usuarioId) return
    if (accion === 'cancelar' && !(await confirmarOperacion({titulo:'¿Solicitar cancelación?',mensaje:'El inventario solo se liberará cuando el servidor confirme que corresponde.',accion:'Solicitar cancelación',peligro:true}))) return
    bloqueo.current = true
    revision.current += 1
    setOcupado(accion); setError('')
    try {
      const fn = { iniciar: iniciarPago, sincronizar: sincronizarPago, cancelar: cancelarPago }[accion]
      const resultado = await fn(id)
      if (!montado.current || obtenerSesion()?.id !== usuarioId) return
      const destino = accion === 'iniciar' ? enlaceCheckout(resultado) : null
      setPago(resultado)
      setConsultaIncierta(false)
      setPedido(p => ({ ...p, estado: resultado.estadoPedido }))
      if (destino) window.location.assign(destino)
    } catch (e) {
      if (montado.current && obtenerSesion()?.id === usuarioId) {
        setConsultaIncierta(true)
        setError(e.message || 'No se pudo verificar el pago. Conservamos tu pedido; no crees otro.')
      }
    } finally {
      bloqueo.current = false
      if (montado.current) setOcupado('')
    }
  }

  if (cargando) return retorno ? <>
    <CabeceraCompra paso={3} titulo="Verificando tu pago" texto="Estamos consultando el estado de tu pedido."/>
    <AvisoPrueba/>
    <section className="aa-form-panel" aria-busy="true">
      <EstadoVerificacion consultando referencia={id}/>
    </section>
  </> : <p role="status">Consultando tu pedido…</p>
  if (!pedido) return <section className="aa-form-panel"><p role="alert" className="aa-form-error">{error}</p><button className="aa-btn aa-btn-outline" onClick={() => { setCargando(true); setError(''); setIntento(i => i + 1) }}>Reintentar consulta</button> <Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>
  const confirmado = estadosConfirmados.includes(pedido.estado)
  const cancelado = pedido.estado === 'Cancelado'
  const fallido = !confirmado && !cancelado && ['failed','expired'].includes(pago?.estadoPago)
  const revisionProveedor = pago?.estadoPago === 'revision'
  const verificandoRetorno = pedido.estado === pendiente && (retorno || !!pago || consultaIncierta) && !fallido
  const esperando = verificandoRetorno
  const titulo = confirmado ? '¡Gracias por tu compra!' : cancelado ? 'Compra cancelada' : fallido ? 'No pudimos completar tu pago' : esperando ? 'Estamos verificando tu pago' : 'Finaliza tu compra'
  function pagar() {
    if (bloqueo.current || pedido.estado !== pendiente || fallido || verificandoRetorno || pago || consultaIncierta) return
    ejecutar('iniciar')
  }
  return <>
    <CabeceraCompra paso={confirmado?4:3} titulo={titulo} texto={confirmado?'Tu compra quedó registrada correctamente.':cancelado?'Este pedido ya no está activo.':fallido?'Revisa el estado antes de realizar otro pedido.':esperando?'Esperamos la confirmación del proveedor.':'Revisa el resumen y elige cómo continuar.'}/>
    <AvisoPrueba/>
    <div className="aa-checkout-payment-grid">
      <section className="aa-form-panel aa-checkout-method">
        {confirmado || cancelado ? <div className={`aa-checkout-result ${confirmado?'ok':'cancelado'}`} role="status"><span aria-hidden="true">{confirmado?'✓':'×'}</span><h2>{confirmado?'Compra confirmada':'Pedido cancelado'}</h2><p>{confirmado?(pago?.acreditado===true?'Tu pago de prueba fue acreditado y verificado.':'El servidor registra tu pedido como confirmado o en despacho.'):'Puedes regresar a la tienda para realizar una nueva compra.'}</p><p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')} · {pedido.estado}</p></div> : verificandoRetorno ? <>
          <EstadoVerificacion consultando={ocupado === 'sincronizar'} referencia={pedido.id}/>
          {revisionProveedor && <p role="alert" className="aa-form-error">El proveedor presenta una discrepancia o la consulta no está disponible. No vuelvas a pagar. Conservamos el pedido en revisión.</p>}
          {error&&<p role="alert" className="aa-form-error">{error}</p>}
          <button type="button" className="aa-btn aa-btn-primary aa-checkout-pay" disabled={!!ocupado} onClick={()=>ejecutar('sincronizar')}>{ocupado==='sincronizar'?'Verificando…':'Verificar estado del pago'}</button>
          <Link to={`/compra-fallida?pedido=${pedido.id}`} className="aa-text-link aa-checkout-account">Opciones de recuperación</Link>
        </> : <>
          <h2>Método de pago</h2>
          <div className="aa-checkout-provider"><div className="aa-checkout-provider-head"><span className="aa-checkout-radio" aria-hidden="true"/><strong>Mercado Pago</strong></div><p>Paga con los medios disponibles en Mercado Pago.</p><div className="aa-checkout-provider-icons" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M15 11h6v5h-6z"/></svg></div></div>
          <p className="aa-checkout-subtitle">Los datos de tu tarjeta se ingresan directamente en Mercado Pago. Usa únicamente una tarjeta de prueba.</p>
          {fallido&&<p role="alert" className="aa-form-error">El proveedor informó un pago fallido o vencido. Consulta el estado de este pedido o solicita su cancelación.</p>}
          {esperando&&<p role="status" className="aa-checkout-wait">Todavía no hemos recibido la confirmación. No necesitas crear otro pedido.</p>}
          {pago?.estadoPago==='iniciando'&&<p role="status">Estamos recuperando tu enlace de pago. Conserva este pedido.</p>}
          {!retorno && !fallido && <p className="aa-checkout-wait"><strong>Después de pagar:</strong> presiona «Volver a la tienda» en Mercado Pago para consultar la confirmación de tu compra.</p>}
          {ocupado&&<p role="status">{ocupado==='iniciar'?'Preparando tu pago…':ocupado==='cancelar'?'Comprobando cancelación…':'Consultando el estado de tu pago…'}</p>}
          {error&&<p role="alert" className="aa-form-error">{error} Si ya intentaste pagar, verifica este mismo pedido antes de repetir la compra.</p>}
          <p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')}</p>
          <details className="aa-checkout-help"><summary>¿Necesitas ayuda con tu pago?</summary><p>Si cerraste Mercado Pago o ya realizaste el pago, puedes comprobar el estado de tu compra aquí.</p><div className="aa-detail-actions"><button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar('sincronizar')}>Verificar pago</button><button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar('cancelar')}>Solicitar cancelación</button></div><Link to={`/compra-fallida?pedido=${pedido.id}`} className="aa-text-link">Opciones de recuperación</Link></details>
        </>}
      </section>
      <aside className="aa-form-panel aa-checkout-summary"><h2>Resumen de compra</h2><ul className="aa-order-items">{(pedido.detalles??[]).map((d,i)=><li key={d.id??i}><span>{d.productoNombre}{(d.varianteColor||d.varianteTalla)&&` (${[d.varianteColor,d.varianteTalla].filter(Boolean).join(' · ')})`} × {d.cantidad}</span><strong>{dinero(d.subtotal)}</strong></li>)}</ul><TotalesCompra pedido={pedido} confirmado={confirmado}/>
        {!confirmado&&!cancelado&&!verificandoRetorno&&!pago&&!consultaIncierta&&<button type="button" className="aa-btn aa-btn-primary aa-checkout-pay" disabled={!!ocupado||fallido||pedido.estado!==pendiente||esperando} onClick={pagar}>{ocupado==='iniciar'?'Preparando…':`Pagar ${dinero(pedido.total)} →`}</button>}
        {confirmado?<>
          <Link to="/productos" className="aa-btn aa-btn-primary aa-checkout-pay" style={{gap:'10px',alignItems:'center'}}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
            Volver a la tienda
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
          </Link>
          <Link to="/mi-cuenta" className="aa-btn aa-btn-outline aa-checkout-pay" style={{gap:'10px',alignItems:'center'}}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>
            Ver mi pedido
          </Link>
          <Link to="/" className="aa-text-link aa-checkout-account">Ir a la página de inicio</Link>
        </>:cancelado?<Link to="/productos" className="aa-btn aa-btn-primary aa-checkout-pay">Volver a la tienda</Link>:<Link to="/mi-cuenta" className="aa-text-link aa-checkout-account">Ver mis pedidos</Link>}
      </aside>
    </div>
  </>
}

export default function PagoPedido() {
  const { id } = useParams()
  const { search } = useLocation()
  const retorno = esRetornoMercadoPago(search)
  const [sesion, setSesion] = useState(obtenerSesion)
  useEffect(() => {
    const actualizar = () => setSesion(obtenerSesion())
    window.addEventListener('sesionActualizada', actualizar)
    return () => window.removeEventListener('sesionActualizada', actualizar)
  }, [])
  if (!sesion) return <Navigate to="/login" replace />
  if (sesion.tipoUsuario !== 'Cliente') return <Navigate to="/mi-cuenta" replace />
  if (!/^[1-9]\d*$/.test(id ?? '') || !Number.isSafeInteger(Number(id))) return <Navigate to="/mi-cuenta" replace />
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page aa-checkout-commercial">
    {import.meta.env.DEV ? <GestionPago key={`${sesion.id}:${id}:${retorno}`} id={id} usuarioId={sesion.id} retorno={retorno}/> : <section className="aa-form-panel"><h1>Pagos no disponibles</h1><p>Esta integración solo funciona en el entorno de pruebas local.</p><Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>}
  </main><Footer/></div>
}
