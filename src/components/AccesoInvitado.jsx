import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/alma-pago-unificado.css'
import { consultarInvitado, iniciarInvitado, confirmarInvitado, reenviarInvitado, salirInvitado } from '../services/invitadosService'
import { obtenerSesion, suscribirSesion } from '../services/sesionService'

// La identidad y el desafío solo viven en memoria. El token reside en cookie HttpOnly.
export default function AccesoInvitado({ children }) {
  const [cuenta,setCuenta]=useState(obtenerSesion)
  const [identidad,setIdentidad]=useState(null),[cargando,setCargando]=useState(true)
  const [correo,setCorreo]=useState(''),[desafio,setDesafio]=useState(''),[codigo,setCodigo]=useState('')
  const [error,setError]=useState(''),[ocupado,setOcupado]=useState(false)
  const montado=useRef(false),bloqueo=useRef(false),version=useRef(0)
  useEffect(()=>{montado.current=true;return()=>{montado.current=false;version.current++}},[])
  useEffect(()=>suscribirSesion(()=>{version.current++;setCuenta(obtenerSesion());setIdentidad(null);setDesafio('');setCodigo('');setCorreo('')}),[])
  useEffect(()=>{
    if(cuenta){setCargando(false);return}
    let vigente=true;const v=version.current
    setCargando(true)
    consultarInvitado().then(i=>{if(vigente&&v===version.current&&!obtenerSesion())setIdentidad(i)}).catch(e=>{if(vigente&&v===version.current&&e.status!==401)setError(e.message)}).finally(()=>{if(vigente&&v===version.current)setCargando(false)})
    return()=>{vigente=false}
  },[cuenta])
  function caducar(){version.current++;setIdentidad(null);setDesafio('');setCodigo('');setCorreo('');setError('Verifica tu correo nuevamente para continuar.')}
  async function operar(fn){
    if(bloqueo.current||obtenerSesion())return
    bloqueo.current=true;setOcupado(true);setError('');const v=version.current
    const vigente=()=>montado.current&&v===version.current&&!obtenerSesion()
    try{await fn(vigente)}catch(e){if(vigente())setError(e.message||'No se pudo completar la operación.')}finally{bloqueo.current=false;if(montado.current)setOcupado(false)}
  }
  if(cuenta)return <section className="aa-form-panel"><h2>Ya tienes una sesión de cuenta</h2><p>Para usar una compra de invitado, cierra primero la sesión de tu cuenta.</p><Link to="/mi-cuenta" className="aa-btn aa-btn-primary">Mi cuenta</Link></section>
  if(cargando)return <p role="status">Comprobando sesión de invitado…</p>
  if(identidad)return <><section className="aa-form-panel aa-invitado-verificado"><div><strong>Correo verificado:</strong> {identidad.correo}</div><button type="button" className="aa-btn aa-btn-outline" disabled={ocupado} onClick={()=>operar(async vigente=>{await salirInvitado();if(vigente()){setIdentidad(null);setCorreo('');setCodigo('');setDesafio('')}})}>Cerrar sesión de invitado</button>{error&&<p role="alert">{error}</p>}</section>{children(identidad,caducar)}</>
  return <section className="aa-form-panel"><h2>Continuar como invitado</h2><p>Verifica tu correo para comprar o consultar tus pedidos, sin crear una cuenta.</p>
    <form className="aa-form" onSubmit={e=>{e.preventDefault();operar(async vigente=>{if(!desafio){const d=await iniciarInvitado(correo);if(vigente())setDesafio(d)}else{const i=await confirmarInvitado(desafio,codigo);if(vigente()){setIdentidad(i);setDesafio('');setCodigo('');setCorreo('')}}})}}>
      <label htmlFor="invitado-correo">Correo electrónico</label><input id="invitado-correo" type="email" required maxLength={100} autoComplete="email" value={correo} readOnly={!!desafio} disabled={ocupado} onChange={e=>setCorreo(e.target.value)}/>
      {desafio&&<><label htmlFor="invitado-codigo">Código de seis dígitos</label><input id="invitado-codigo" required pattern="[0-9]{6}" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={codigo} disabled={ocupado} onChange={e=>setCodigo(e.target.value)}/><small>El código vence en 10 minutos. Reenvío disponible después de dos minutos.</small></>}
      {error&&<p role="alert" className="aa-form-error">{error}</p>}
      <button className="aa-btn aa-btn-primary" disabled={ocupado}>{ocupado?'Procesando…':desafio?'Verificar correo':'Enviar código'}</button>
      {desafio&&<><button type="button" className="aa-btn aa-btn-outline" disabled={ocupado} onClick={()=>operar(async vigente=>{await reenviarInvitado(desafio);if(vigente())setCodigo('')})}>Reenviar código</button><button type="button" className="aa-text-link" disabled={ocupado} onClick={()=>{setDesafio('');setCodigo('');setError('')}}>Cambiar correo</button></>}
    </form><p><Link to="/login">Iniciar sesión con una cuenta</Link> · <Link to="/registro">Crear cuenta</Link></p>
  </section>
}
