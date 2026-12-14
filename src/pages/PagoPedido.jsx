import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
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

function GestionPago({ id, usuarioId }) {
  const [pedido, setPedido] = useState(null)
  const [pago, setPago] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState('')
  const [intento, setIntento] = useState(0)
  const bloqueo = useRef(false)
  const revision = useRef(0)
  const montado = useRef(false)
  useEffect(() => { montado.current = true; return () => { montado.current = false } }, [])
  useEffect(() => {
    let vigente = true
    obtenerMisPedidos().then(lista => {
      if (!vigente || obtenerSesion()?.id !== usuarioId) return
      const propio = lista.find(p => String(p.id) === id)
      if (!propio) setError('No encontramos este pedido en tu cuenta.')
      setPedido(propio ?? null)
    }).catch(e => { if (vigente) setError(e.message || 'No se pudo consultar el pedido.') })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [id, usuarioId, intento])

  // La conciliación ocurre en Spring Boot, incluso si esta página está cerrada.
  // Aquí solo consultamos MySQL mediante la API propia; jamás asumimos que un retorno es un pago.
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

  async function ejecutar(accion, ventana = null) {
    if (bloqueo.current || !pedido || obtenerSesion()?.id !== usuarioId) { ventana?.close(); return }
    if (accion === 'cancelar' && !window.confirm('¿Quieres solicitar la cancelación del pago? El inventario solo se liberará cuando el servidor confirme que corresponde.')) return
    bloqueo.current = true
    revision.current += 1
    setOcupado(accion); setError(''); setPago(null)
    try {
      const fn = { iniciar: iniciarPago, sincronizar: sincronizarPago, cancelar: cancelarPago }[accion]
      const resultado = await fn(id)
      if (!montado.current || obtenerSesion()?.id !== usuarioId) { ventana?.close(); return }
      const destino = accion === 'iniciar' ? enlaceCheckout(resultado) : null
      if (ventana && !ventana.closed) {
        if (destino) { try { ventana.location.replace(destino) } catch { ventana.close() } }
        else ventana.close()
      }
      setPago(resultado)
      setPedido(p => ({ ...p, estado: resultado.estadoPedido }))
    } catch (e) {
      ventana?.close()
      if (montado.current && obtenerSesion()?.id === usuarioId) setError(e.message || 'No se pudo verificar el pago. Conservamos tu pedido; no crees otro.')
    } finally {
      bloqueo.current = false
      if (montado.current) setOcupado('')
    }
  }

  if (cargando) return <p role="status">Consultando tu pedido…</p>
  if (!pedido) return <section className="aa-form-panel"><p role="alert" className="aa-form-error">{error}</p><button className="aa-btn aa-btn-outline" onClick={() => { setCargando(true); setError(''); setIntento(i => i + 1) }}>Reintentar consulta</button> <Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>
  const enlace = enlaceCheckout(pago)
  const confirmado = estadosConfirmados.includes(pedido.estado)
  const cancelado = pedido.estado === 'Cancelado'
  const fallido = !confirmado && !cancelado && ['failed','expired'].includes(pago?.estadoPago)
  const esperando = !!pago && !confirmado && !cancelado && !fallido && !enlace && pago.estadoPago !== 'iniciando'
  const titulo = confirmado ? '¡Gracias por tu compra!' : cancelado ? 'Compra cancelada' : fallido ? 'No pudimos completar tu pago' : esperando ? 'Estamos verificando tu pago' : 'Finaliza tu compra'
  function pagar() {
    if (bloqueo.current || pedido.estado !== pendiente || fallido) return
    // Abrir dentro del clic evita el bloqueo de ventanas emergentes. Solo se navega a una URL validada.
    let ventana = null
    try { ventana = window.open('about:blank','_blank'); if (ventana) ventana.opener = null } catch { ventana?.close(); ventana = null }
    ejecutar('iniciar', ventana)
  }
  return <>
    <CabeceraCompra paso={confirmado?4:3} titulo={titulo} texto={confirmado?'Tu compra quedó registrada correctamente.':cancelado?'Este pedido ya no está activo.':fallido?'Revisa el estado antes de realizar otro pedido.':esperando?'Esperamos la confirmación del proveedor.':'Revisa el resumen y elige cómo continuar.'}/>
    <AvisoPrueba/>
    <div className="aa-checkout-payment-grid">
      <section className="aa-form-panel aa-checkout-method">
        {confirmado || cancelado ? <div className={`aa-checkout-result ${confirmado?'ok':'cancelado'}`} role="status"><span aria-hidden="true">{confirmado?'✓':'×'}</span><h2>{confirmado?'Compra confirmada':'Pedido cancelado'}</h2><p>{confirmado?(pago?.acreditado===true?'Tu pago de prueba fue acreditado y verificado.':'El servidor registra tu pedido como confirmado o en despacho.'):'Puedes regresar a la tienda para realizar una nueva compra.'}</p><p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')} · {pedido.estado}</p></div> : <>
          <h2>Método de pago</h2>
          <div className="aa-checkout-provider"><div className="aa-checkout-provider-head"><span className="aa-checkout-radio" aria-hidden="true"/><strong>Mercado Pago</strong></div><p>Paga con los medios disponibles en Mercado Pago.</p><div className="aa-checkout-provider-icons" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M15 11h6v5h-6z"/></svg></div></div>
          <p className="aa-checkout-subtitle">Los datos de tu tarjeta se ingresan directamente en Mercado Pago. Usa únicamente una tarjeta de prueba.</p>
          {fallido&&<p role="alert" className="aa-form-error">El proveedor informó un pago fallido o vencido. Consulta el estado de este pedido o solicita su cancelación.</p>}
          {esperando&&<p role="status" className="aa-checkout-wait">Todavía no hemos recibido la confirmación. No necesitas crear otro pedido.</p>}
          {pago?.estadoPago==='iniciando'&&<p role="status">Estamos recuperando tu enlace de pago. Conserva este pedido.</p>}
          {enlace&&<p role="status" className="aa-checkout-wait">Tu enlace está listo. Cuando termines de pagar, vuelve a esta pestaña: la confirmación se actualizará automáticamente.</p>}
          {ocupado&&<p role="status">{ocupado==='iniciar'?'Preparando tu pago…':ocupado==='cancelar'?'Comprobando cancelación…':'Consultando el estado de tu pago…'}</p>}
          {error&&<p role="alert" className="aa-form-error">{error} Si ya intentaste pagar, verifica este mismo pedido antes de repetir la compra.</p>}
          <p className="aa-checkout-reference">Referencia: #{String(pedido.id).padStart(6,'0')}</p>
          <details className="aa-checkout-help"><summary>¿Necesitas ayuda con tu pago?</summary><p>Si cerraste Mercado Pago o ya realizaste el pago, puedes comprobar el estado de tu compra aquí.</p><div className="aa-detail-actions"><button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar('sincronizar')}>Verificar pago</button><button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={()=>ejecutar('cancelar')}>Solicitar cancelación</button></div><Link to={`/compra-fallida?pedido=${pedido.id}`} className="aa-text-link">Opciones de recuperación</Link></details>
        </>}
      </section>
      <aside className="aa-form-panel aa-checkout-summary"><h2>Resumen de compra</h2><TotalesCompra pedido={pedido} confirmado={confirmado}/>
        {!confirmado&&!cancelado&&(enlace&&!ocupado?<a className="aa-btn aa-btn-primary aa-checkout-pay" href={enlace} target="_blank" rel="noopener noreferrer">Pagar {dinero(pedido.total)} →</a>:<button type="button" className="aa-btn aa-btn-primary aa-checkout-pay" disabled={!!ocupado||fallido||pedido.estado!==pendiente||esperando} onClick={pagar}>{ocupado==='iniciar'?'Preparando…':esperando?'Esperando confirmación':`Pagar ${dinero(pedido.total)} →`}</button>)}
        {confirmado?<><Link to="/mi-cuenta" className="aa-btn aa-btn-primary aa-checkout-pay">Ver mi pedido</Link><Link to="/productos" className="aa-btn aa-btn-outline aa-checkout-pay">Seguir comprando</Link></>:cancelado?<Link to="/productos" className="aa-btn aa-btn-primary aa-checkout-pay">Volver a la tienda</Link>:<Link to="/mi-cuenta" className="aa-text-link aa-checkout-account">Ver mis pedidos</Link>}
      </aside>
    </div>
  </>
}

export default function PagoPedido() {
  const { id } = useParams()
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
    {import.meta.env.DEV ? <GestionPago key={`${sesion.id}:${id}`} id={id} usuarioId={sesion.id}/> : <section className="aa-form-panel"><h1>Pagos no disponibles</h1><p>Esta integración solo funciona en el entorno de pruebas local.</p><Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>}
  </main><Footer/></div>
}
