import { useEffect, useRef, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { obtenerCategoriasGestion, guardarCategoria } from '../../services/categoriasService'
import { useDatos } from './adminUtils'
import { EditorCaracteristicas } from '../../components/CaracteristicasCatalogo'
import '../../styles/alma-categorias-grupos.css'

export const grupos = [['FLORAL','Preparados florales'],['ACCESORIOS','Accesorios'],['OTROS','Otros productos']]
const paleta = [['Lavanda','#B5A0CE'],['Terracota','#CA9784'],['Celeste','#91B8CC'],['Dorado','#E2C477'],['Verde salvia','#9EB49A'],['Rosado','#DFA1B5'],['Coral','#E49785'],['Turquesa','#78BDB6'],['Violeta','#9575B7'],['Azul','#7394CB'],['Naranja','#E4AA71'],['Verde oliva','#A8AE72'],['Borgoña','#A36479'],['Gris','#A4A8B2'],['Beige','#D4C1A5'],['Menta','#A8D5BD'],['Rojo','#C76E73'],['Azul petróleo','#56868D'],['Lila','#D2B9E6'],['Amarillo','#E8D98A']]
const inicial={nombre:'',orden:0,activo:true,grupo:'FLORAL',color:'',descripcion:'',caracteristicas:[]}
export default function AdminCategorias(){
  const {datos,error,cargando,recargar}=useDatos(obtenerCategoriasGestion)
  const [edicion,setEdicion]=useState(null),[form,setForm]=useState(inicial),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false),[confirmarNombre,setConfirmarNombre]=useState(false)
  const bloqueo=useRef(false),dialogo=useRef(null),origen=useRef(null)
  const cambiar=(k,v)=>{setForm(f=>({...f,[k]:v}));setConfirmarNombre(false)}
  function abrir(c,grupo){origen.current=document.activeElement;setEdicion(c?{id:c.id,nombre:c.nombre}:{id:null});setForm(c?{...inicial,...c,color:c.color??'',descripcion:c.descripcion??'',grupo:c.grupo??'OTROS'}:{...inicial,grupo});setMensaje('');setConfirmarNombre(false)}
  useEffect(()=>{if(!edicion)return;const d=dialogo.current;d.showModal();return()=>{if(d.open)d.close();origen.current?.focus({preventScroll:true})}},[edicion])
  function cerrar(){if(!bloqueo.current)setEdicion(null)}
  async function guardar(e){
    e.preventDefault();if(bloqueo.current||!edicion)return
    if(edicion.id!=null&&edicion.nombre!==form.nombre.trim()&&!confirmarNombre){setConfirmarNombre(true);return}
    bloqueo.current=true;setOcupado(true);setMensaje('')
    try{await guardarCategoria(edicion.id,form);await recargar();setEdicion(null)}catch(e){setMensaje(e.message||'No se pudo guardar la subcategoría.')}finally{bloqueo.current=false;setOcupado(false)}
  }
  const colorValido=/^#[0-9a-f]{6}$/i.test(form.color)
  return <AdminLayout title="Categorías" description="Organiza la tienda en tres grupos. Crea las subcategorías que necesites sin borrar productos ni su historial." action={<button className="aa-admin-secondary" onClick={recargar} disabled={cargando||ocupado}>Actualizar</button>}>
    {error&&<p role="alert" className="aa-admin-error">{error}</p>}
    {cargando?<p role="status">Cargando…</p>:grupos.map(([clave,nombre])=>{
      const filas=(datos??[]).filter(c=>(c.grupo??'OTROS')===clave)
      return <section className="aa-admin-panel" key={clave}><div className="aa-admin-sectionhead"><h2>{nombre}</h2><button type="button" className="aa-admin-primary" disabled={ocupado} onClick={()=>abrir(null,clave)}>Nueva subcategoría</button></div>
      <p className="aa-admin-note">Los números menores aparecen primero dentro del grupo; si coinciden se ordenan por nombre.</p>
      {filas.length?<div className="aa-admin-tablewrap"><table><thead><tr><th>Subcategoría</th><th>Orden</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{filas.map(c=><tr key={c.id}><td>{c.color&&<span className="aa-categoria-punto" style={{background:c.color}} aria-hidden="true"/>}{c.nombre}</td><td>{c.orden}</td><td>{c.activo?'Activa':'Desactivada'}</td><td><button type="button" className="aa-admin-secondary" disabled={ocupado} onClick={()=>abrir(c,clave)}>Editar</button></td></tr>)}</tbody></table></div>:<p>No hay subcategorías.</p>}</section>
    })}
    {edicion&&<dialog ref={dialogo} className="aa-categoria-dialog" aria-labelledby="aa-categoria-titulo" onCancel={e=>{e.preventDefault();cerrar()}} onClick={e=>{if(e.target===e.currentTarget)cerrar()}}><form className="aa-admin-form" onSubmit={guardar}><fieldset disabled={ocupado}>
      <div className="aa-admin-sectionhead"><h2 id="aa-categoria-titulo">{edicion.id==null?'Nueva subcategoría':'Editar subcategoría'}</h2><button type="button" className="aa-admin-secondary" aria-label="Cerrar edición" onClick={cerrar}>×</button></div>
      <label>Grupo principal<select value={form.grupo} onChange={e=>cambiar('grupo',e.target.value)}>{grupos.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>
      <label>Nombre<input required maxLength={50} value={form.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label>
      <label>Descripción breve (opcional)<textarea rows={2} maxLength={250} value={form.descripcion} onChange={e=>cambiar('descripcion',e.target.value)}/></label>
      <label>Prioridad de aparición<input type="number" min="0" max="9999" step="1" required value={form.orden} onChange={e=>cambiar('orden',e.target.value)}/></label>
      <label className="aa-admin-check"><input type="checkbox" checked={form.activo} onChange={e=>cambiar('activo',e.target.checked)}/> Visible en el catálogo</label>
      <h3>Color identificativo (opcional)</h3><p className="aa-admin-note">Identifica la familia; no representa un color de compra ni una indicación médica.</p>
      <div className="aa-categoria-paleta">{paleta.map(([n,c])=><button key={c} type="button" aria-pressed={form.color.toUpperCase()===c} aria-label={n} title={n} onClick={()=>cambiar('color',c)}><span style={{background:c}}/>{n}</button>)}</div>
      <div className="aa-admin-formgrid"><label>Color personalizado<input type="color" value={colorValido?form.color:'#9EB49A'} onChange={e=>cambiar('color',e.target.value.toUpperCase())}/></label><label>Código HEX<input value={form.color} maxLength={7} placeholder="#9EB49A" pattern="#[0-9a-fA-F]{6}" onChange={e=>cambiar('color',e.target.value)}/></label></div>
      <button type="button" className="aa-admin-secondary" onClick={()=>cambiar('color','')}>Quitar color</button>
      <div className="aa-categoria-preview" style={{borderColor:colorValido?form.color:'#d4d0df',background:colorValido?`${form.color}22`:'#fff'}}><strong>{colorValido&&<span className="aa-categoria-punto" style={{background:form.color}}/>}{form.nombre||'Nueva subcategoría'}</strong><p>{form.descripcion||'Vista previa de la descripción.'}</p></div>
      <EditorCaracteristicas valor={form.caracteristicas} onChange={v=>cambiar('caracteristicas',v)}/>
      <p className="aa-admin-note">Para desactivar una subcategoría, traslada o desactiva antes sus productos visibles. Para cambiar de grupo, traslada todos sus productos.</p>
      {confirmarNombre&&<p role="alert" className="aa-admin-note">El nombre puede afectar los borradores y las etiquetas actuales. Confirma nuevamente para guardar el cambio.</p>}
      {mensaje&&<p role="alert" className="aa-admin-error">{mensaje}</p>}
      <div className="aa-admin-actions"><button type="submit" className="aa-admin-primary">{ocupado?'Guardando…':confirmarNombre?'Confirmar cambio de nombre':'Guardar subcategoría'}</button><button type="button" className="aa-admin-secondary" onClick={cerrar}>Cancelar</button></div>
    </fieldset></form></dialog>}
  </AdminLayout>
}
