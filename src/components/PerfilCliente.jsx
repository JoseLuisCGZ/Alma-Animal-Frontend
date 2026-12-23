import { confirmarOperacion } from './ModalConfirmacion'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { regionesComunas } from '../data/regiones'
import { codigosRegiones, datosDespachoGuardados } from '../utils/datosDespacho'
import { actualizarPerfil, cambiarClavePerfil, eliminarCuenta } from '../services/perfilService'

const inicial = s => ({nombre:s.nombre??'',apellidos:s.apellidos??'',telefono:s.telefono??'',...datosDespachoGuardados(s)})
export function DatosPerfilCliente({sesion}) {
  const [f,setF]=useState(()=>inicial(sesion)),[ocupado,setOcupado]=useState(false),[error,setError]=useState(''),[aviso,setAviso]=useState('')
  const bloqueo=useRef(false)
  const comunas=regionesComunas[codigosRegiones.indexOf(f.region)]?.comunas??[]
  const cambiar=e=>{const {name,value}=e.target;setAviso('');setF(a=>name==='region'?{...a,region:value,comuna:'',direccion:value?a.direccion:''}:{...a,[name]:value})}
  const campo=k=>({id:`perfil-${k}`,name:k,value:f[k]??'',onChange:cambiar})
  async function guardar(e){
    e.preventDefault();if(bloqueo.current)return;bloqueo.current=true;setOcupado(true);setError('');setAviso('')
    try{const u=await actualizarPerfil(f);setF(inicial(u));setAviso('Tus datos se guardaron correctamente.')}
    catch(e){setError(e.message||'No se pudieron guardar los datos.')}
    finally{bloqueo.current=false;setOcupado(false)}
  }
  return <section className="aa-form-panel aa-profile" aria-labelledby="perfil-datos-titulo">
    <h2 id="perfil-datos-titulo">Información personal</h2><p>Actualiza los datos que deseas usar en próximas compras.</p>
    <form className="aa-form" onSubmit={guardar}><fieldset disabled={ocupado} className="aa-form">
      <label htmlFor="perfil-nombre">Nombre</label><input {...campo('nombre')} required maxLength={50} autoComplete="given-name"/>
      <label htmlFor="perfil-apellidos">Apellidos</label><input {...campo('apellidos')} required maxLength={100} autoComplete="family-name"/>
      <label htmlFor="perfil-correo">Correo verificado</label><input id="perfil-correo" value={sesion.correo??''} readOnly type="email"/>
      <small>El correo no se modifica desde este formulario. Requiere verificación independiente.</small>
      <label htmlFor="perfil-telefono">Teléfono (opcional)</label><input {...campo('telefono')} type="tel" maxLength={20} autoComplete="tel"/>
      <h3>Dirección guardada (opcional)</h3><p>Podrás seleccionar otra dirección al comprar. Los pedidos anteriores conservan sus datos.</p>
      <label htmlFor="perfil-region">Región</label><select className="aa-input" {...campo('region')}><option value="">Sin dirección guardada</option>{regionesComunas.map((r,i)=><option key={codigosRegiones[i]} value={codigosRegiones[i]}>{r.region}</option>)}</select>
      <label htmlFor="perfil-comuna">Comuna</label><select className="aa-input" {...campo('comuna')} disabled={!f.region} required={!!f.region}><option value="">Selecciona comuna</option>{comunas.map(c=><option key={c}>{c}</option>)}</select>
      <label htmlFor="perfil-direccion">Dirección</label><input {...campo('direccion')} disabled={!f.region} required={!!f.region} maxLength={300} autoComplete="street-address"/>
      <button type="button" className="aa-btn aa-btn-outline" onClick={()=>{setF(a=>({...a,region:'',comuna:'',direccion:''}));setAviso('Guarda los cambios para quitar la dirección.')}}>Quitar dirección guardada</button>
      {error&&<p className="aa-form-error" role="alert">{error}</p>}{aviso&&<p role="status">{aviso}</p>}
      <button type="submit" className="aa-btn aa-btn-primary">{ocupado?'Guardando…':'Guardar cambios'}</button>
    </fieldset></form>
  </section>
}

function CierreCuentaCliente(){
  const navigate=useNavigate(),[actual,setActual]=useState(''),[confirmacion,setConfirmacion]=useState(''),[ocupado,setOcupado]=useState(false),[error,setError]=useState('')
  const bloqueo=useRef(false)
  async function cerrar(e){
    e.preventDefault();if(bloqueo.current)return;setError('')
    if(confirmacion!=='ELIMINAR'||!actual||new TextEncoder().encode(actual).length>72){setError('Confirma con tu contraseña y escribe ELIMINAR.');return}
    if(!(await confirmarOperacion({titulo:'¿Eliminar tu cuenta definitivamente?',mensaje:'Se eliminará tu perfil y se cerrarán tus sesiones. No podrás recuperar el historial desde una cuenta nueva.',accion:'Eliminar cuenta',peligro:true})))return
    bloqueo.current=true;setOcupado(true)
    try{await eliminarCuenta(actual,confirmacion);navigate('/',{replace:true})}
    catch(e){setError(e.message||'No se pudo confirmar el cierre. Si se perdió la conexión, verifica tu acceso antes de repetirlo.')}
    finally{setActual('');setConfirmacion('');bloqueo.current=false;setOcupado(false)}
  }
  return <details className="aa-order"><summary><strong>Eliminar mi cuenta</strong></summary>
    <div className="aa-order-body"><h3>Cierre definitivo</h3>
      <p>Se eliminarán tu perfil, dirección guardada, credenciales y vínculos de acceso. Se cerrarán todas tus sesiones. No podrás recuperar el historial desde una cuenta nueva.</p>
      <p>Los registros de compras, pagos y los datos necesarios asociados a ellos se conservarán según corresponda. Antes del cierre deben estar resueltos todos tus pedidos y pagos.</p>
      <p>Guarda tus comprobantes antes de continuar. Si utilizas Google y no tienes contraseña, puedes establecerla mediante la recuperación de cuenta.</p>
      <form className="aa-form" onSubmit={cerrar}><fieldset className="aa-form" disabled={ocupado}>
        <label htmlFor="cierre-clave">Contraseña actual</label><input id="cierre-clave" type="password" autoComplete="current-password" maxLength={72} required value={actual} onChange={e=>setActual(e.target.value)}/>
        <label htmlFor="cierre-confirmacion">Escribe ELIMINAR</label><input id="cierre-confirmacion" autoComplete="off" maxLength={20} required value={confirmacion} onChange={e=>setConfirmacion(e.target.value)}/>
        {error&&<p className="aa-form-error" role="alert">{error}</p>}
        <button type="submit" className="aa-btn aa-btn-outline" disabled={confirmacion!=='ELIMINAR'||!actual||ocupado}>{ocupado?'Procesando…':'Eliminar cuenta definitivamente'}</button>
      </fieldset></form>
    </div>
  </details>
}

export function SeguridadPerfilCliente(){
  const navigate=useNavigate(),[actual,setActual]=useState(''),[nueva,setNueva]=useState(''),[repetir,setRepetir]=useState(''),[ocupado,setOcupado]=useState(false),[error,setError]=useState('')
  const bloqueo=useRef(false)
  async function guardar(e){
    e.preventDefault();if(bloqueo.current)return;setError('')
    if(nueva!==repetir){setError('Las contraseñas nuevas no coinciden.');return}
    if(nueva.length<12||nueva.length>64||new TextEncoder().encode(nueva).length>72||new TextEncoder().encode(actual).length>72){setError('Usa entre 12 y 64 caracteres y como máximo 72 bytes.');return}
    if(!(await confirmarOperacion({titulo:'¿Cambiar contraseña?',mensaje:'Se cerrarán todas tus sesiones. Deberás ingresar con tu nueva contraseña.',accion:'Cambiar contraseña'})))return
    bloqueo.current=true;setOcupado(true)
    try{await cambiarClavePerfil(actual,nueva);navigate('/login',{replace:true})}
    catch(e){setError(e.message||'No se pudo cambiar la contraseña.');}
    finally{setActual('');setNueva('');setRepetir('');bloqueo.current=false;setOcupado(false)}
  }
  return <section className="aa-form-panel aa-profile" aria-labelledby="perfil-seguridad-titulo"><h2 id="perfil-seguridad-titulo">Seguridad de la cuenta</h2>
    <p>Al cambiar tu contraseña se cerrarán todas las sesiones, incluida esta. No se modificará tu correo verificado.</p>
    <form className="aa-form" onSubmit={guardar}><fieldset className="aa-form" disabled={ocupado}>
      <label htmlFor="perfil-clave-actual">Contraseña actual</label><input id="perfil-clave-actual" value={actual} onChange={e=>setActual(e.target.value)} type="password" required maxLength={72} autoComplete="current-password"/>
      <label htmlFor="perfil-clave-nueva">Nueva contraseña</label><input id="perfil-clave-nueva" value={nueva} onChange={e=>setNueva(e.target.value)} type="password" required minLength={12} maxLength={64} autoComplete="new-password"/>
      <label htmlFor="perfil-clave-repetir">Repetir nueva contraseña</label><input id="perfil-clave-repetir" value={repetir} onChange={e=>setRepetir(e.target.value)} type="password" required minLength={12} maxLength={64} autoComplete="new-password"/>
      <small>Utiliza una contraseña única de al menos 12 caracteres. Si se pierde la conexión durante el cambio, comprueba el acceso antes de repetirlo.</small>
      {error&&<p className="aa-form-error" role="alert">{error}</p>}
      <button type="submit" className="aa-btn aa-btn-primary">{ocupado?'Cambiando…':'Cambiar contraseña'}</button>
    </fieldset></form>
    <CierreCuentaCliente/>
  </section>
}
