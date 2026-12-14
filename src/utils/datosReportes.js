const CONFIRMADOS = new Set(['Confirmado', 'En preparación', 'Enviado', 'Entregado'])
const texto = v => String(v ?? '')
const numero = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v)
const columna = (header, width = 22, tipo = 'texto') => ({ header, width, tipo })
const clp = header => columna(header, 19, 'clp')
const entero = header => columna(header, 18, 'entero')
const pedidosColumnas = [columna('Pedido', 15), columna('Fecha registrada', 26), columna('Estado'), clp('Subtotal (CLP)'), clp('Descuento (CLP)'), clp('Despacho (CLP)'), clp('Total (CLP)'), columna('Cupón')]
const filaPedido = p => [texto(p.id), texto(p.fecha).replace('T',' '), texto(p.estado), numero(p.subtotal), numero(p.descuento), numero(p.costoEnvio), numero(p.total), texto(p.cupon)]
const hoja = (nombre, columnas, filas) => ({ nombre, columnas, filas })
export function datosReporte(tipo, productos, pedidos) {
  if (!Array.isArray(productos) || !Array.isArray(pedidos)) throw new Error('No se han cargado los datos del reporte.')
  if (tipo === 'pedidos') return [hoja('Pedidos', pedidosColumnas, pedidos.map(filaPedido))]
  if (tipo === 'ventas') {
    const confirmados = pedidos.filter(p => CONFIRMADOS.has(p.estado))
    const detalle = confirmados.flatMap(p => (p.detalles ?? []).map(d => [texto(p.id), texto(d.productoNombre), numero(d.cantidad), numero(d.subtotal)]))
    return [hoja('Pedidos confirmados', pedidosColumnas, confirmados.map(filaPedido)), hoja('Detalle de productos', [columna('Pedido',15), columna('Producto',42), entero('Cantidad'), clp('Subtotal (CLP)')], detalle)]
  }
  if (tipo === 'inventario') return [hoja('Inventario', [columna('Código'), columna('Producto',42), columna('Categoría',32), clp('Precio (CLP)'), entero('Stock'), entero('Stock crítico'), columna('Estado'), columna('Alerta')], productos.map(p => [texto(p.codigo ?? p.id), texto(p.nombre), texto(p.categoria), numero(p.precio), numero(p.stock), numero(p.stockCritico), p.activo ? 'Activo' : 'Desactivado', p.activo && numero(p.stockCritico) !== null && numero(p.stock) !== null && Number(p.stock) <= Number(p.stockCritico) ? 'Stock bajo' : '']))]
  throw new Error('Tipo de reporte desconocido.')
}
