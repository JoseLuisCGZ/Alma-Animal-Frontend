import { useEffect, useRef, useState } from 'react'
import { MAX_FOTOS, MAX_ORIGINAL, TIPOS_FOTO, urlImagen } from '../services/imagenesProductoService'

function VistaFoto({ foto }) {
  const [vista, setVista] = useState('')
  const [error, setError] = useState(false)
  useEffect(() => {
    setError(false)
    if (!foto.archivo) { setVista(urlImagen(foto.ruta)); return }
    const temporal = URL.createObjectURL(foto.archivo)
    setVista(temporal)
    return () => URL.revokeObjectURL(temporal)
  }, [foto.archivo, foto.ruta])
  return vista && !error ? <img src={vista} alt={foto.archivo?.name || 'Fotografía del producto'} onError={()=>setError(true)}/> : <span>Vista no disponible</span>
}

export default function SelectorImagenes({ fotos, onChange, disabled }) {
  const input = useRef(null)
  const secuencia = useRef(0)
  const [arrastre, setArrastre] = useState(false)
  const [aviso, setAviso] = useState('')
  function agregar(archivos) {
    if (disabled) return
    const nuevas = [], errores = []
    for (const archivo of archivos) {
      if (fotos.length + nuevas.length >= MAX_FOTOS) { errores.push('Máximo cinco fotografías.'); break }
      if (!TIPOS_FOTO.includes(archivo.type) || !archivo.size || archivo.size > MAX_ORIGINAL) {
        errores.push(`${archivo.name}: selecciona JPG, PNG o WebP de hasta 12 MB.`); continue
      }
      nuevas.push({id:`local-${++secuencia.current}`,archivo})
    }
    setAviso(errores.join(' '))
    if (nuevas.length) onChange([...fotos, ...nuevas])
  }
  function principal(indice) {
    const copia = [...fotos]; const [foto] = copia.splice(indice, 1); onChange([foto, ...copia])
  }
  return <section className="aa-fotos-selector" aria-label="Fotografías del producto">
    <div className="aa-fotos-cabecera"><h3>Fotografías del producto</h3><span>{fotos.length}/{MAX_FOTOS}</span></div>
    <p>La primera fotografía será la portada del catálogo. Puedes seleccionar otra como principal.</p>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={disabled} onChange={e=>{agregar(Array.from(e.target.files || []));e.target.value=''}}/>
    <button type="button" disabled={disabled || fotos.length >= MAX_FOTOS} className={`aa-fotos-drop ${arrastre?'aa-fotos-arrastre':''}`}
      onClick={()=>input.current?.click()}
      onDragOver={e=>{e.preventDefault();if(!disabled)setArrastre(true)}} onDragLeave={()=>setArrastre(false)}
      onDrop={e=>{e.preventDefault();setArrastre(false);agregar(Array.from(e.dataTransfer.files || []))}}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></svg>
      <strong>Arrastra tus fotografías aquí</strong><span>o haz clic para buscar archivos</span><small>JPG, PNG o WebP · Hasta 12 MB por imagen original</small>
    </button>
    {aviso&&<p role="alert" className="aa-admin-error">{aviso}</p>}
    {fotos.length>0&&<div className="aa-fotos-lista">{fotos.map((foto,i)=><article key={foto.id} className="aa-fotos-tarjeta">
      <div className="aa-fotos-vista"><VistaFoto foto={foto}/>{i===0&&<span>Principal</span>}</div>
      <div className="aa-fotos-acciones">{i>0&&<button type="button" className="aa-admin-secondary" disabled={disabled} onClick={()=>principal(i)}>Hacer principal</button>}
        <button type="button" className="aa-admin-secondary" disabled={disabled} onClick={()=>{onChange(fotos.filter((_,n)=>n!==i));setAviso('')}}>Quitar</button></div>
    </article>)}</div>}
    <small>Las fotografías se optimizan automáticamente y se guardan junto con el producto.</small>
  </section>
}
