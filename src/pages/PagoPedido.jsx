import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { obtenerSesion } from '../services/sesionService'
import { obtenerMisPedidos } from '../services/pedidosService'
import { iniciarPago, sincronizarPago, cancelarPago, enlaceCheckout, consultarEstadoPago } from '../services/pagosService'
import { formatearCLP } from '../services/carritoService'
import '../styles/alma.css'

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

  async function ejecutar(accion) {
    if (bloqueo.current || !pedido || obtenerSesion()?.id !== usuarioId) return
    if (accion === 'cancelar' && !window.confirm('¿Quieres solicitar la cancelación del pago? El inventario solo se liberará cuando el servidor confirme que corresponde.')) return
    bloqueo.current = true
    revision.current += 1
    setOcupado(accion); setError(''); setPago(null)
    try {
      const fn = { iniciar: iniciarPago, sincronizar: sincronizarPago, cancelar: cancelarPago }[accion]
      const resultado = await fn(id)
      if (!montado.current || obtenerSesion()?.id !== usuarioId) return
      setPago(resultado)
      setPedido(p => ({ ...p, estado: resultado.estadoPedido }))
    } catch (e) {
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
  const titulo = confirmado ? 'Pedido confirmado' : cancelado ? 'Pedido cancelado' : fallido ? 'No se pudo completar el pago' : 'Completa tu pago'
  return <section className="aa-form-panel aa-order-receipt">
    <span className="aa-eyebrow">Paso 3 · Pago de prueba</span>
    <h1>{titulo}</h1><p>Pedido #{pedido.id} · <strong>{pedido.estado}</strong></p>
    <p className="aa-message">Modo de prueba: utiliza exclusivamente tarjetas de prueba de Mercado Pago. No se realizan cobros reales ni se emiten boletas tributarias.</p>
    <dl className="aa-order-totals">
      <div><dt>Subtotal</dt><dd>{dinero(pedido.subtotal)}</dd></div>
      <div><dt>Descuento{pedido.cupon ? ` (${pedido.cupon})` : ''}</dt><dd>−{dinero(pedido.descuento)}</dd></div>
      <div><dt>Despacho</dt><dd>{dinero(pedido.costoEnvio)}</dd></div>
      <div><dt>Total del pedido</dt><dd><strong>{dinero(pedido.total)}</strong></dd></div>
    </dl>
    {confirmado && <p role="status">{pago?.acreditado === true ? 'Pago acreditado y verificado por el servidor.' : 'El servidor registra este pedido como confirmado o en despacho.'} Puedes seguir su estado en Mis pedidos.</p>}
    {cancelado && <p role="status">El servidor registra este pedido como cancelado. Si deseas comprar, vuelve a la tienda.</p>}
    {!confirmado && !cancelado && <>
      <h2>Mercado Pago</h2>
      {fallido && <div className="aa-message" role="alert"><strong>El proveedor informó un pago fallido o vencido.</strong><p>Tu pedido #{pedido.id} no está confirmado. Consulta el estado o solicita cancelación; no generes otro pedido mientras exista una reserva sin resolver.</p><Link to={`/compra-fallida?pedido=${pedido.id}`} className="aa-text-link">Ver opciones de recuperación</Link></div>}
      <p>Prepara el enlace de pago y ábrelo en otra pestaña. Cuando termines, regresa aquí. La tienda comprobará automáticamente el estado de tu pedido. Si tarda, puedes verificarlo manualmente.</p>
      {pago && <p role="status">Estado del pago: <strong>{pago.estadoPago}</strong>{pago.estadoPago === 'iniciando' && '. Aún no hay una orden externa verificada; conserva este pedido.'}{pago.estadoPago !== 'iniciando' && !enlace && !pago.acreditado && '. Todavía no se ha confirmado el pedido.'}</p>}
      {error && <p role="alert" className="aa-form-error">{error} Si ya intentaste pagar, verifica este mismo pedido antes de repetir la compra.</p>}
      {ocupado && <p role="status">{ocupado === 'iniciar' ? 'Preparando pago…' : ocupado === 'cancelar' ? 'Comprobando cancelación…' : 'Consultando Mercado Pago…'}</p>}
      <div className="aa-detail-actions">
        {enlace && !ocupado ? <a className="aa-btn aa-btn-primary" href={enlace} target="_blank" rel="noopener noreferrer">Abrir Mercado Pago</a> : <button type="button" className="aa-btn aa-btn-primary" disabled={!!ocupado || pedido.estado !== pendiente || fallido} onClick={() => ejecutar('iniciar')}>Preparar o recuperar pago</button>}
        <button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={() => ejecutar('sincronizar')}>Verificar ahora</button>
        <button type="button" className="aa-btn aa-btn-outline" disabled={!!ocupado} onClick={() => ejecutar('cancelar')}>Solicitar cancelación</button>
      </div>
      {!fallido && <p><Link to={`/compra-fallida?pedido=${pedido.id}`} className="aa-text-link">¿No pudiste completar el pago?</Link></p>}
      <small>No cierres la compra creando otro pedido si hay un error de conexión. Puedes regresar a este pedido desde tu cuenta.</small>
    </>}
    <div className="aa-detail-actions"><Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link><Link to="/productos" className="aa-btn aa-btn-outline">Volver a la tienda</Link></div>
  </section>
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
  return <div className="aa-home"><Navbar/><main className="aa-wrap aa-section aa-cart-page">
    {import.meta.env.DEV ? <GestionPago key={`${sesion.id}:${id}`} id={id} usuarioId={sesion.id}/> : <section className="aa-form-panel"><h1>Pagos no disponibles</h1><p>Esta integración solo funciona en el entorno de pruebas local.</p><Link to="/mi-cuenta" className="aa-btn aa-btn-outline">Mis pedidos</Link></section>}
  </main><Footer/></div>
}
