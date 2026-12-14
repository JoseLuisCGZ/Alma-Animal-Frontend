import { datosReporte } from './datosReportes'
export async function crearExcel(tipo, productos, pedidos) {
  const hojas = datosReporte(tipo, productos, pedidos)
  // Carga diferida: no aumenta el peso inicial del catálogo público.
  const { default: ExcelJS } = await import('exceljs')
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Alma Animal'
  libro.created = new Date()
  const info = libro.addWorksheet('Información')
  info.columns = [{header:'Concepto',width:26},{header:'Descripción',width:95}]
  info.addRows([
    ['Reporte', tipo],
    ['Generado', new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Santiago'}).format(new Date())],
    ['Entorno', 'Demostración. Los pedidos de prueba no representan ingresos reales.'],
    ['Origen', 'Datos consultados al backend desde el panel administrativo.'],
    ['Ventas', 'Se consideran pedidos confirmados o posteriores; no es una conciliación de pagos.'],
    ['Detalle', 'Los subtotales de artículos no incluyen descuentos globales ni despacho.'],
    ['Alcance', 'Todos los registros devueltos por la API; no incluye datos de contacto del cliente.']
  ])
  function formato(ws) {
    ws.views = [{state:'frozen',ySplit:1}]
    const encabezado = ws.getRow(1)
    encabezado.height = 25
    encabezado.eachCell(c => {c.font = {bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF344A80'}};c.alignment={vertical:'middle'}})
    ws.autoFilter = {from:{row:1,column:1},to:{row:1,column:ws.columnCount}}
    ws.eachRow((r,i)=>{if(i>1&&i%2===0)r.eachCell(c=>{c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF4F0FA'}}})})
  }
  formato(info)
  for (const h of hojas) {
    const ws = libro.addWorksheet(h.nombre)
    ws.columns = h.columnas.map(c=>({header:c.header,width:c.width}))
    ws.addRows(h.filas)
    h.columnas.forEach((c,i)=>{if(c.tipo==='clp')ws.getColumn(i+1).numFmt='"$" #,##0';if(c.tipo==='entero')ws.getColumn(i+1).numFmt='0'})
    formato(ws)
  }
  return libro.xlsx.writeBuffer()
}
export function descargarExcel(buffer, tipo) {
  const fecha = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'}).format(new Date())
  const blob = new Blob([buffer], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href=url; a.download=`alma-animal-${tipo}-${fecha}.xlsx`
  document.body.appendChild(a)
  try { a.click() } finally { a.remove(); window.setTimeout(()=>URL.revokeObjectURL(url),30000) }
}
