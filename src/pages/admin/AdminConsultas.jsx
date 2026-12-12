import AdminLayout from '../../components/AdminLayout'
import { obtenerConsultas } from '../../services/contactoService'
import { useDatos } from './adminUtils'
export default function AdminConsultas() {
  const { datos, error, cargando, recargar } = useDatos(obtenerConsultas)
  return <AdminLayout title="Consultas de clientes" description="Mensajes recibidos desde el formulario de contacto. Se muestran los 100 más recientes." action={<button className="aa-admin-secondary" type="button" onClick={recargar} disabled={cargando}>Actualizar</button>}>
    {error && <p className="aa-admin-error" role="alert">{error}</p>}
    {cargando ? <p role="status">Cargando consultas…</p> : datos && (datos.length ? datos.map(m => <article className="aa-admin-panel" key={m.id}>
      <h2>{m.nombre}</h2><p>{m.correo}</p><small>{String(m.creadoUtc ?? '').replace('T', ' ').slice(0,16)} UTC</small><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginTop:12}}>{m.comentario}</p>
    </article>) : <p>No hay consultas recibidas.</p>)}
  </AdminLayout>
}
