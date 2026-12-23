import { datosReporte } from './datosReportes'
export async function crearExcel(tipo, productos, pedidos, publicos = null) {
  const hojas = datosReporte(tipo, productos, pedidos, publicos)
  // Carga diferida: no aumenta el peso inicial del catálogo público.
  const { default: ExcelJS } = await import('exceljs')
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Alma Animal'
  libro.created = new Date()
  function formato(ws) {
    ws.views = [{state:'frozen',ySplit:1}]
    const encabezado = ws.getRow(1)
    encabezado.height = 25
    encabezado.eachCell(c => {c.font = {bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF344A80'}};c.alignment={vertical:'middle'}})
    ws.autoFilter = {from:{row:1,column:1},to:{row:1,column:ws.columnCount}}
    ws.eachRow((r,i)=>{if(i>1&&i%2===0)r.eachCell(c=>{c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF4F0FA'}}})})
  }
  for (const h of hojas) {
    const ws = libro.addWorksheet(h.nombre)
    ws.columns = h.columnas.map(c=>({header:c.header,width:c.width}))
    ws.addRows(h.filas)
    h.columnas.forEach((c,i)=>{if(c.tipo==='clp')ws.getColumn(i+1).numFmt='"$" #,##0';if(c.tipo==='entero')ws.getColumn(i+1).numFmt='0'})
    formato(ws)
  }
  // Las hojas comerciales se crean primero; las notas quedan al final.
  const info = libro.addWorksheet('Información')
  info.columns = [{header:'Concepto',width:27},{header:'Descripción',width:95}]
  const nombres = {inventario:'Inventario',pedidos:'Pedidos',ventas:'Pedidos confirmados'}
  info.addRows([
    ['Reporte', nombres[tipo]],
    ['Generado', new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Santiago'}).format(new Date())],
    ['Origen', 'Panel de gestión de Alma Animal'],
    ['Modo de compilación', import.meta.env.DEV ? 'Desarrollo' : 'Distribución'],
    ...(tipo === 'inventario' ? [
      ['Inventario', 'El stock total ya incluye las variantes habilitadas. No sumar ambas hojas.'],
      ['Alertas', 'Umbral aplicado a cada combinación habilitada.'],
      ['Visibilidad', 'Catálogo público al momento de exportar.']
    ] : [
      ['Importes', 'Valores en CLP; los totales corresponden a pedidos, no a liquidaciones del proveedor.'],
      ['Detalle', 'Los subtotales de artículos no incluyen descuentos globales ni despacho.'],
      ['Resumen', 'Los grupos de estados son subconjuntos; no sumar la fila Todos con las demás.']
    ])
  ])
  formato(info)
  info.getColumn(2).alignment = {wrapText:true,vertical:'middle'}
  info.eachRow((r,i)=>{if(i>1)r.height=32})
  // Seleccionar la primera hoja de datos al abrir el archivo.
  libro.views = [{activeTab:0,firstSheet:0}]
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
