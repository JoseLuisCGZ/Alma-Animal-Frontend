import { confirmarOperacion } from '../../components/ModalConfirmacion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import { obtenerUsuarios,cambiarBloqueoUsuario } from '../../services/usuariosService'
import { useDatos } from './adminUtils'

export default function AdminUsuarios(){
  const {datos,error,cargando,recargar}=useDatos(obtenerUsuarios)
  const [busqueda,setBusqueda]=useState(''),[filtro,setFiltro]=useState(''),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('')
  async function cambiar(u){
    if(ocupado||u.tipoUsuario==='Administrador')return
    if(!(await confirmarOperacion({titulo:u.bloqueado?'¿Rehabilitar usuario?':'¿Bloquear usuario?',mensaje:u.bloqueado?`La cuenta de ${u.nombre} podrá iniciar sesión nuevamente.`:`Se invalidarán las sesiones de ${u.nombre} y se conservarán sus pedidos.`,accion:u.bloqueado?'Rehabilitar usuario':'Bloquear usuario',peligro:!u.bloqueado})))return
    setOcupado(true);setMensaje('')
    try{await cambiarBloqueoUsuario(u.id,!u.bloqueado);await recargar()}
    catch(e){setMensaje(e.message)}finally{setOcupado(false)}
  }
  const usuarios=(datos??[]).filter(u=>(!filtro||u.tipoUsuario===filtro)&&`${u.nombre} ${u.apellidos} ${u.correo} ${u.tipoUsuario}`.toLowerCase().includes(busqueda.toLowerCase()))
  return <AdminLayout title="Usuarios" description="Consulta las cuentas y administra el acceso del equipo y los clientes." action={<Link className="aa-admin-primary" to="/admin/usuarios/nuevo">Nueva cuenta interna</Link>}>
    <p className="aa-admin-note">Los datos de clientes son de consulta. No se pueden editar ni eliminar cuentas desde este panel. Bloquea una cuenta solo cuando exista una razón justificada.</p>
    <section className="aa-admin-panel"><div className="aa-admin-toolbar"><label>Buscar usuario<input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label><label>Rol<select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos</option><option>Cliente</option><option>Vendedor</option><option>Administrador</option></select></label><button className="aa-admin-secondary" onClick={recargar} disabled={cargando||ocupado}>Actualizar</button></div>
      {(error||mensaje)&&<p role="alert" className="aa-admin-error">{error||mensaje}</p>}
      {cargando?<p>Cargando…</p>:datos&&<div className="aa-admin-tablewrap"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{usuarios.map(u=><tr key={u.id}><td>{u.nombre} {u.apellidos}</td><td>{u.correo}</td><td>{u.tipoUsuario}</td><td>{u.bloqueado?'Bloqueado':'Activo'}</td><td><div className="aa-admin-actions">{u.tipoUsuario==='Cliente'?<span>Solo consulta</span>:<Link to={`/admin/usuarios/${u.id}/editar`}>Editar cuenta interna</Link>}{u.tipoUsuario!=='Administrador'&&<button disabled={ocupado} onClick={()=>cambiar(u)}>{u.bloqueado?'Rehabilitar':'Bloquear'}</button>}</div></td></tr>)}</tbody></table>{!usuarios.length&&<p>No hay resultados.</p>}</div>}
    </section>
  </AdminLayout>
}
