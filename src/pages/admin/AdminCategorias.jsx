import { useRef, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { obtenerCategoriasGestion, guardarCategoria } from '../../services/categoriasService'
import { useDatos } from './adminUtils'

const inicial={nombre:'',orden:0,activo:true}
export default function AdminCategorias(){
  const {datos,error,cargando,recargar}=useDatos(obtenerCategoriasGestion)
  const [id,setId]=useState(null),[form,setForm]=useState(inicial),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false)
  const bloqueo=useRef(false)
  const cambiar=(k,v)=>setForm(f=>({...f,[k]:v}))
  function limpiar(){setId(null);setForm(inicial);setMensaje('')}
  function editar(c){setId(c.id);setForm({nombre:c.nombre,orden:c.orden??0,activo:c.activo});setMensaje('')}
  async function guardar(e){
    e.preventDefault();if(bloqueo.current)return
    const anterior=datos?.find(c=>c.id===id)
    if(anterior&&anterior.nombre!==form.nombre.trim()&&!window.confirm('¿Cambiar el nombre? Los productos se conservarán, pero los colores y borradores de las familias florales dependen del nombre original.'))return
    bloqueo.current=true;setOcupado(true);setMensaje('')
    try{await guardarCategoria(id,form);limpiar();await recargar()}catch(e){setMensaje(e.message)}finally{bloqueo.current=false;setOcupado(false)}
  }
  return <AdminLayout title="Categorías" description="Organiza el catálogo sin eliminar productos ni su historial." action={<button className="aa-admin-secondary" onClick={recargar} disabled={cargando||ocupado}>Actualizar</button>}>
    <section className="aa-admin-panel"><form className="aa-admin-form" onSubmit={guardar}><fieldset disabled={ocupado}>
      <h2>{id==null?'Nueva categoría':'Editar categoría'}</h2>
      <div className="aa-admin-formgrid"><label>Nombre<input required maxLength={50} value={form.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label>
      <label>Orden<input required type="number" min="0" max="9999" step="1" value={form.orden} onChange={e=>cambiar('orden',e.target.value)}/></label></div>
      <label className="aa-admin-check"><input type="checkbox" checked={form.activo} onChange={e=>cambiar('activo',e.target.checked)}/> Visible en el catálogo</label>
      <p className="aa-admin-note">Los números menores aparecen primero. Para desactivar una categoría, traslada o desactiva antes sus productos visibles. No se borran registros.</p>
      <div className="aa-admin-actions"><button className="aa-admin-primary">Guardar categoría</button>{id!=null&&<button type="button" className="aa-admin-secondary" onClick={limpiar}>Cancelar edición</button>}</div>
    </fieldset></form>{mensaje&&<p className="aa-admin-error" role="alert">{mensaje}</p>}</section>
    <section className="aa-admin-panel"><h2>Categorías existentes</h2>{error&&<p className="aa-admin-error" role="alert">{error}</p>}{cargando?<p>Cargando…</p>:datos&&<div className="aa-admin-tablewrap"><table><thead><tr><th>Nombre</th><th>Orden</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{datos.map(c=><tr key={c.id}><td>{c.nombre}</td><td>{c.orden}</td><td>{c.activo?'Activa':'Desactivada'}</td><td><button type="button" disabled={ocupado} onClick={()=>editar(c)}>Editar</button></td></tr>)}</tbody></table>{!datos.length&&<p>No hay categorías.</p>}</div>}</section>
  </AdminLayout>
}
