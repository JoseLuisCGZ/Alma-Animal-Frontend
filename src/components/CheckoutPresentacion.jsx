import { Link } from 'react-router-dom'
import { formatearCLP } from '../services/carritoService'
import '../styles/alma-checkout.css'

export const dineroCompra = v => formatearCLP(Number(v ?? 0))

function calcularPorcentajeAhorro(pedido) {
  const subtotal = Number(pedido.subtotal ?? 0)
  const descuento = Number(pedido.descuento ?? 0)

  if (
    !Number.isFinite(subtotal) ||
    !Number.isFinite(descuento) ||
    subtotal <= 0 ||
    descuento <= 0 ||
    descuento > subtotal
  ) {
    return null
  }

  return (descuento / subtotal) * 100
}

function formatearPorcentaje(valor) {
  if (valor < 0.05) return '<0,1'

  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 1
  }).format(valor)
}

export function PasosCompra({ paso }) {
  const pasos = [
    'Carrito',
    'Despacho',
    'Pago',
    'Confirmación'
  ]

  return (
    <ol
      className="aa-checkout-steps"
      aria-label="Progreso de compra"
    >
      {pasos.map((nombre, i) => (
        <li
          key={nombre}
          className={
            i + 1 === paso
              ? 'actual'
              : i + 1 < paso
                ? 'completo'
                : ''
          }
          aria-current={
            i + 1 === paso ? 'step' : undefined
          }
        >
          <span aria-hidden="true">
            {i + 1 < paso ? '✓' : i + 1}
          </span>

          <strong>{nombre}</strong>
        </li>
      ))}
    </ol>
  )
}

export function CabeceraCompra({ paso, titulo, texto }) {
  return (
    <>
      <div className="aa-checkout-heading">

        <Link
          to="/productos"
          className="aa-text-link"
        >
          ← Seguir explorando
        </Link>

        <span className="aa-checkout-lock">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <rect
              x="5"
              y="10"
              width="14"
              height="11"
              rx="3"
            />

            <path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3" />
          </svg>

          Pago externo protegido
        </span>

      </div>

      <PasosCompra paso={paso} />

      <h1 className="aa-checkout-title">
        {titulo}
      </h1>

      {texto && (
        <p className="aa-checkout-subtitle">
          {texto}
        </p>
      )}
    </>
  )
}

export function TotalesCompra({
  pedido,
  confirmado = false
}) {
  const descuento = Number(pedido.descuento ?? 0)
  const tieneDescuento = descuento > 0
  const porcentaje = calcularPorcentajeAhorro(pedido)

  return (
    <>
      <dl className="aa-order-totals aa-checkout-totals">

        <div>
          <dt>Subtotal</dt>
          <dd>{dineroCompra(pedido.subtotal)}</dd>
        </div>

        {tieneDescuento && (
          <div>
            <dt>
              Descuento

              {porcentaje !== null && (
                <strong
                  title="Porcentaje de ahorro sobre el subtotal, redondeado"
                  style={{ color: '#34664b' }}
                >
                  {' '}({formatearPorcentaje(porcentaje)} %)
                </strong>
              )}

              {pedido.cupon && (
                <small
                  style={{
                    display: 'block',
                    marginTop: '4px',
                    opacity: 0.8
                  }}
                >
                  {pedido.cupon}
                </small>
              )}
            </dt>

            <dd className="aa-checkout-discount">
              −{dineroCompra(descuento)}
            </dd>
          </div>
        )}

        <div>
          <dt>Despacho</dt>
          <dd>{dineroCompra(pedido.costoEnvio)}</dd>
        </div>

        <div className="aa-checkout-total">
          <dt>
            {confirmado
              ? 'Total de la compra'
              : 'Total a pagar'}
          </dt>

          <dd>{dineroCompra(pedido.total)}</dd>
        </div>

      </dl>

      {tieneDescuento && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            backgroundColor: '#e6f2e9',
            color: '#34664b',
            border: '1px solid #c9dfce',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '16px',
            fontSize: '0.9rem',
            fontWeight: 600
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M20 13 11 22 2 13V2h11l9 9z" />
            <circle cx="7.5" cy="7.5" r="1.5" />
          </svg>

          <span>
            {confirmado ? 'Ahorraste' : 'Ahorras'}
            {' '}
            {dineroCompra(descuento)}
            {' '}en esta compra.
          </span>
        </div>
      )}
    </>
  )
}

// Enlace fijo al sitio oficial: no se envían datos del pedido en la URL.
export function SeguimientoBlueExpress({ pedido }) {
  const codigo = String(pedido?.codigoSeguimiento ?? '').trim()
  if (!codigo) return null
  const despachado = ['Enviado', 'Entregado'].includes(pedido.estado)
  return (
    <div>
      <p><strong>Número de seguimiento (OS):</strong> {codigo}</p>
      {despachado && <p><a className="aa-btn aa-btn-outline" href="https://www.blue.cl/" target="_blank" rel="noopener noreferrer">Seguir envío en Blue Express</a><br/><small>Ingresa el número de seguimiento en el sitio del transportista.</small></p>}
    </div>
  )
}

export function AvisoPrueba() {
  return (
    <p className="aa-checkout-test">
      Modo de prueba · No se realizan cobros reales
      ni se emiten boletas tributarias.
    </p>
  )
}