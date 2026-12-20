import { useEffect,useState } from 'react'
import { Link,useNavigate,useParams } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import { obtenerUsuarioPorId,agregarUsuario,actualizarUsuario,tiposUsuario } from '../../services/usuariosService'
const inicial={nombre:'',apellidos:'',correo:'',contrasena:'',tipoUsuario:'Vendedor'}
export default function UsuarioFormulario(){
  const {id}=useParams(),navigate=useNavigate()
  const [f,setF]=useState(inicial),[cargando,setCargando]=useState(true),[listo,setListo]=useState(false),[ocupado,setOcupado]=useState(false),[error,setError]=useState('')
  useEffect(()=>{let vivo=true;setCargando(true);setListo(false);setError('');(id?obtenerUsuarioPorId(id):Promise.resolve(inicial)).then(u=>{if(vivo){setF({...inicial,...u,contrasena:''});setListo(true)}}).catch(e=>vivo&&setError(e.message)).finally(()=>vivo&&setCargando(false));return()=>{vivo=false}},[id])
  const cambiar=(k,v)=>setF(a=>({...a,[k]:v}))
  const campo=(k,label,opts={})=><label>{label}<input value={f[k]??''} onChange={e=>cambiar(k,e.target.value)} {...opts}/></label>
  async function guardar(e){
    e.preventDefault();if(ocupado||!listo||f.tipoUsuario==='Cliente')return
    setOcupado(true);setError('')
    try{
      if(!f.nombre.trim()||!f.apellidos.trim())throw new Error('Completa nombre y apellidos.')
      if(!id&&(!f.contrasena.trim()||f.contrasena.length<12||f.contrasena.length>64||new TextEncoder().encode(f.contrasena).length>72))throw new Error('Usa entre 12 y 64 caracteres y como máximo 72 bytes.')
      if(id)await actualizarUsuario(id,f);else await agregarUsuario(f)
      navigate('/admin/usuarios')
    }catch(e){setError(e.message)}finally{setOcupado(false)}
  }
  return <AdminLayout title={id?(f.tipoUsuario==='Cliente'?'Cuenta de cliente':'Editar cuenta interna'):'Nueva cuenta interna'} description="Los clientes administran sus propios datos. Aquí solo se crean cuentas del equipo." action={<Link className="aa-admin-secondary" to="/admin/usuarios">Volver</Link>}>
    {error&&<p role="alert" className="aa-admin-error">{error}</p>}
    {cargando?<p>Cargando…</p>:listo&&(f.tipoUsuario==='Cliente'?<section className="aa-admin-panel"><h2>Datos básicos</h2><p>{f.nombre} {f.apellidos}</p><p>{f.correo}</p><p>{f.bloqueado?'Bloqueado':'Activo'} · Los datos de esta cuenta no se pueden modificar desde administración.</p></section>:<form className="aa-admin-panel aa-admin-form" onSubmit={guardar}><fieldset disabled={ocupado}>
      <div className="aa-admin-formgrid">{campo('nombre','Nombre',{required:true,maxLength:50})}{campo('apellidos','Apellidos',{required:true,maxLength:100})}{campo('correo','Correo',{type:'email',required:true,maxLength:100,readOnly:Boolean(id)})}{!id&&campo('contrasena','Contraseña inicial',{type:'password',required:true,minLength:12,maxLength:64,autoComplete:'new-password'})}<label>Rol<select disabled={Boolean(id)} value={f.tipoUsuario} onChange={e=>cambiar('tipoUsuario',e.target.value)}>{tiposUsuario.map(t=><option key={t}>{t}</option>)}</select></label></div>
      {id?<p className="aa-admin-note">Por seguridad, no se modifican correo, rol ni contraseña desde esta vista.</p>:<p className="aa-admin-note">Crea esta cuenta únicamente con autorización de la persona responsable. Usa una contraseña única y robusta.</p>}
      <button className="aa-admin-primary">{ocupado?'Guardando…':'Guardar cuenta'}</button>
    </fieldset></form>)}
  </AdminLayout>
}
