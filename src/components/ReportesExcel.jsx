import { useRef, useState } from 'react'
import { obtenerSesion } from '../services/sesionService'
import { crearExcel, descargarExcel } from '../utils/exportarExcel'
const opciones = [['pedidos','Pedidos'],['ventas','Ventas de prueba'],['inventario','Inventario']]
export function permiteReporte(sesion, tipo) {
  return sesion?.tipoUsuario === 'Administrador' ? opciones.some(([t])=>t===tipo) : sesion?.tipoUsuario === 'Vendedor' && ['pedidos','inventario'].includes(tipo)
}
export default function ReportesExcel({ productos, pedidos }) {
  const [ocupado,setOcupado] = useState('')
  const [mensaje,setMensaje] = useState('')
  const [error,setError] = useState('')
  const bloqueo = useRef(false)
  const sesionActual=obtenerSesion()
  const disponibles=opciones.filter(([tipo])=>permiteReporte(sesionActual,tipo))
  async function exportar(tipo) {
    const sesion = obtenerSesion()
    if (bloqueo.current || !permiteReporte(sesion,tipo)) return
    bloqueo.current = true
    setOcupado(tipo);setMensaje('');setError('')
    try {
      const buffer = await crearExcel(tipo,productos,pedidos)
      const actual = obtenerSesion()
      if(!permiteReporte(actual,tipo) || actual.id !== sesion.id) throw new Error('Tu sesión cambió. Vuelve a ingresar.')
      descargarExcel(buffer,tipo)
      setMensaje('Archivo Excel generado. Revisa las descargas del navegador.')
    } catch(e) { setError(e.message || 'No se pudo generar el reporte.') }
    finally { bloqueo.current=false;setOcupado('') }
  }
  if(!disponibles.length)return null
  return <section className="aa-admin-panel">
    <div className="aa-admin-sectionhead"><h2>Reportes de gestión</h2><small>Excel (.xlsx)</small></div>
    <p>Descarga los registros del resumen. Presiona Actualizar para obtener los datos más recientes.</p>
    <div className="aa-admin-toolbar" style={{display:'flex',flexWrap:'wrap',gap:'12px'}}>{disponibles.map(([tipo,nombre])=><button key={tipo} type="button" className="aa-admin-secondary" disabled={!!ocupado} onClick={()=>exportar(tipo)}>{ocupado===tipo?'Generando…':`Descargar ${nombre.toLowerCase()}`}</button>)}</div>
    <p className="aa-admin-note">Los reportes no incluyen datos de contacto. Las ventas de prueba no representan ingresos reales.</p>
    {mensaje&&<p role="status">{mensaje}</p>}{error&&<p role="alert" className="aa-admin-error">{error}</p>}
  </section>
}
