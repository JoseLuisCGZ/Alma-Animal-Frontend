import { alertasInventario } from './alertasVariantes'
import { tieneVariantes } from './variantesBorrador'

const CONFIRMADOS = new Set(['Confirmado', 'En preparación', 'Enviado', 'Entregado'])
const texto = v => String(v ?? '')
const numero = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v)
const columna = (header, width = 22, tipo = 'texto') => ({ header, width, tipo })
const clp = header => columna(header, 19, 'clp')
const entero = header => columna(header, 18, 'entero')
const hoja = (nombre, columnas, filas) => ({ nombre, columnas, filas })
const pedidosColumnas = [columna('Pedido',15), columna('Fecha registrada',26), columna('Estado'), clp('Subtotal (CLP)'), clp('Descuento (CLP)'), clp('Despacho (CLP)'), clp('Total (CLP)'), columna('Cupón'), columna('Región',32), columna('Comuna',26), columna('Seguimiento',28), columna('Tipo de compra')]
const filaPedido = p => [texto(p.id), texto(p.fecha).replace('T',' '), texto(p.estado), numero(p.subtotal), numero(p.descuento), numero(p.costoEnvio), numero(p.total), texto(p.cupon), texto(p.envioRegion), texto(p.envioComuna), texto(p.codigoSeguimiento), p.usuarioId === null ? 'Invitado' : p.usuarioId == null ? 'Sin información' : 'Cuenta registrada']
const detalleColumnas = [columna('Pedido',15), columna('Producto',42), entero('Cantidad'), clp('Subtotal (CLP)'), columna('Color'), columna('Talla'), clp('Precio unitario (CLP)'), columna('ID producto',32), columna('Estado del pedido')]
const detallePedidos = pedidos => pedidos.flatMap(p => (p.detalles ?? []).map(d => [texto(p.id), texto(d.productoNombre), numero(d.cantidad), numero(d.subtotal), texto(d.varianteColor), texto(d.varianteTalla), numero(d.precioUnitario), texto(d.productoId), texto(p.estado)]))
const estadoAlerta = a => a ? (a.agotado ? 'Agotado' : 'Stock bajo') : ''

// Resumen comercial: no confunde importes del pedido con dinero liquidado.
function resumenPedidos(pedidos) {
  const grupos = [
    ['Todos', pedidos],
    ['Confirmados y posteriores', pedidos.filter(p => CONFIRMADOS.has(p.estado))],
    ['Pendientes de pago', pedidos.filter(p => p.estado === 'Pendiente de pago')],
    ['Cancelados', pedidos.filter(p => p.estado === 'Cancelado')]
  ]
  const suma = (lista, clave) => lista.some(p => numero(p[clave]) === null) ? null : lista.reduce((s,p) => s + numero(p[clave]), 0)
  return hoja('Resumen', [columna('Grupo de pedidos',34),entero('Pedidos'),clp('Subtotal (CLP)'),clp('Descuentos (CLP)'),clp('Despacho (CLP)'),clp('Total pedidos (CLP)')],
    grupos.map(([nombre,lista]) => [nombre,lista.length,...['subtotal','descuento','costoEnvio','total'].map(k => suma(lista,k))]))
}


export function datosReporte(tipo, productos, pedidos, publicos = null) {
  if (!Array.isArray(productos) || !Array.isArray(pedidos)) throw new Error('No se han cargado los datos del reporte.')
  if (publicos !== null && !Array.isArray(publicos)) throw new Error('No se pudo verificar el catálogo público.')
  if (tipo === 'pedidos') return [hoja('Pedidos', pedidosColumnas, pedidos.map(filaPedido)), hoja('Detalle de productos', detalleColumnas, detallePedidos(pedidos)), resumenPedidos(pedidos)]
  if (tipo === 'ventas') {
    const confirmados = pedidos.filter(p => CONFIRMADOS.has(p.estado))
    return [hoja('Pedidos confirmados', pedidosColumnas, confirmados.map(filaPedido)), hoja('Detalle de productos', detalleColumnas, detallePedidos(confirmados)), resumenPedidos(confirmados)]
  }
  if (tipo === 'inventario') {
    const visibles = publicos === null ? null : new Set(publicos.map(p => p.id))
    const inventario = [], combinaciones = [], alertas = []
    for (const p of productos) {
      const config = p.variantesBorrador
      const variantes = tieneVariantes(config)
      const avisos = alertasInventario(p)
      const visibilidad = visibles === null ? 'No consultada' : visibles.has(p.id) && p.activo ? 'Visible' : 'No visible'
      const codigo = texto(p.codigo ?? p.id), nombre = texto(p.nombre), categoria = texto(p.categoria)
      inventario.push([codigo, nombre, categoria, numero(p.precio), numero(p.stock), numero(p.stockCritico), p.activo ? 'Activo' : 'Desactivado', variantes ? (avisos.length ? `${avisos.length} variante(s) por revisar` : '') : estadoAlerta(avisos[0]), texto(p.tipoProducto), variantes ? 'Por combinación' : 'General', visibilidad])
      if (variantes) {
        for (const i of config.items ?? []) {
          const aviso = avisos.find(a => a.color === (i.color || '') && a.talla === (i.talla || ''))
          combinaciones.push([codigo, nombre, categoria, texto(i.color), texto(i.talla), numero(i.stock), numero(p.stockCritico), i.activo === true ? 'Habilitada' : 'Deshabilitada', p.activo ? 'Activo' : 'Desactivado', visibilidad, estadoAlerta(aviso)])
        }
      }
      for (const a of avisos) alertas.push([codigo, nombre, categoria, texto(a.color), texto(a.talla), numero(a.stock), numero(p.stockCritico), estadoAlerta(a), visibilidad])
    }
    return [
      hoja('Inventario', [columna('Código'), columna('Producto',42), columna('Categoría',32), clp('Precio (CLP)'), entero('Stock disponible total'), entero('Stock crítico'), columna('Estado administrativo'), columna('Alerta',32), columna('Tipo'), columna('Modo de inventario'), columna('Catálogo público')], inventario),
      hoja('Variantes', [columna('Código'), columna('Producto',42), columna('Categoría',32), columna('Color'), columna('Talla'), entero('Stock combinación'), entero('Stock crítico'), columna('Estado variante'), columna('Estado producto'), columna('Catálogo público'), columna('Alerta')], combinaciones),
      hoja('Alertas', [columna('Código'), columna('Producto',42), columna('Categoría',32), columna('Color'), columna('Talla'), entero('Stock disponible'), entero('Stock crítico'), columna('Alerta'), columna('Catálogo público')], alertas)
    ]
  }
  throw new Error('Tipo de reporte desconocido.')
}
