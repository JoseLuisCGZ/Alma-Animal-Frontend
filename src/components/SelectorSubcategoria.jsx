import { useEffect, useId, useRef, useState } from 'react'
import '../styles/alma-selector-subcategoria.css'

export function colorSubcategoria(color) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : null
}

function Punto({color}) {
  const hex=colorSubcategoria(color)
  return <span className="aa-subcategoria-punto" style={{backgroundColor:hex||'transparent', visibility:hex?'visible':'hidden'}} aria-hidden="true"/>
}

export default function SelectorSubcategoria({opciones, valor, incompatible=false, disabled=false, onChange}) {
  const id=useId(), raiz=useRef(null), boton=useRef(null), lista=useRef(null)
  const [abierto,setAbierto]=useState(false)
  const seleccionado=opciones.find(c=>c.nombre===valor)
  function cerrar(devolverFoco=false){setAbierto(false);if(devolverFoco)boton.current?.focus({preventScroll:true})}
  useEffect(()=>{
    if(!abierto)return
    const fuera=e=>{if(!raiz.current?.contains(e.target))setAbierto(false)}
    document.addEventListener('pointerdown',fuera)
    return()=>document.removeEventListener('pointerdown',fuera)
  },[abierto])
  useEffect(()=>{if(disabled)setAbierto(false)},[disabled])
  useEffect(()=>{if(abierto){const actual=lista.current?.querySelector('[aria-selected="true"]')||lista.current?.querySelector('[role="option"]');actual?.focus({preventScroll:true})}},[abierto])
  function teclado(e){
    if(e.key==='Escape'&&abierto){e.preventDefault();e.stopPropagation();cerrar(true);return}
    if(!abierto)return
    const items=Array.from(lista.current?.querySelectorAll('[role="option"]')||[])
    if(!items.length)return
    const pos=items.indexOf(document.activeElement)
    let destino
    if(e.key==='ArrowDown')destino=Math.min(pos+1,items.length-1)
    else if(e.key==='ArrowUp')destino=Math.max(pos-1,0)
    else if(e.key==='Home')destino=0
    else if(e.key==='End')destino=items.length-1
    else return
    e.preventDefault();items[destino]?.focus()
  }
  return <div ref={raiz} className="aa-subcategoria-selector" onKeyDown={teclado} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setAbierto(false)}}>
    <span id={id+'-label'} className="aa-subcategoria-label">Subcategoría</span>
    <button ref={boton} type="button" id={id+'-boton'} className="aa-subcategoria-trigger" disabled={disabled} aria-labelledby={id+'-label '+id+'-valor'} aria-haspopup="listbox" aria-expanded={abierto} aria-controls={id+'-lista'} onClick={()=>setAbierto(a=>!a)} onKeyDown={e=>{if(!abierto&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();setAbierto(true)}}}>
      <Punto color={seleccionado?.color}/><span id={id+'-valor'}>{valor?(incompatible?`${valor} (incompatible)`:`${valor}${seleccionado?.activo===false?' (desactivada)':''}`):'Seleccionar subcategoría'}</span><span className="aa-subcategoria-chevron" aria-hidden="true">⌄</span>
    </button>
    {abierto&&<div ref={lista} id={id+'-lista'} role="listbox" aria-labelledby={id+'-label'} className="aa-subcategoria-lista">
      {opciones.length?opciones.map(c=><button key={c.id} type="button" role="option" aria-selected={valor===c.nombre} tabIndex={-1} className="aa-subcategoria-opcion" onClick={()=>{onChange(c.nombre);cerrar(true)}}><Punto color={c.color}/><span>{c.nombre}{!c.activo?' (desactivada)':''}</span></button>):<p className="aa-admin-note">No hay subcategorías disponibles.</p>}
    </div>}
  </div>
}
