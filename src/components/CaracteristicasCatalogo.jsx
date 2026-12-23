import { TIPOS_CARACTERISTICA, listaCaracteristicas, nuevaCaracteristica, cambiarValor } from '../utils/caracteristicas'
import '../styles/alma-caracteristicas.css'

export function EditorCaracteristicas({valor,onChange}) {
  const campos=listaCaracteristicas(valor)
  const cambiar=(i,k,v)=>onChange(campos.map((d,j)=>j===i?{...d,[k]:v}:d))
  return <section className="aa-caracteristicas" aria-label="Características personalizadas">
    <h3>Características complementarias</h3>
    <p className="aa-admin-note">Crea los campos que necesita esta subcategoría. Los campos básicos de la ficha se conservan. Si ya hay productos, solo se permiten nuevos campos opcionales y cambios de orden.</p>
    {campos.map((d,i)=><div key={d.clave} className="aa-caracteristica-editor">
      <div className="aa-admin-formgrid">
        <label>Nombre del campo<input required maxLength={60} value={d.nombre} onChange={e=>cambiar(i,'nombre',e.target.value)}/></label>
        <label>Tipo de dato<select value={d.tipo} onChange={e=>cambiar(i,'tipo',e.target.value)}>{TIPOS_CARACTERISTICA.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>
        <label>Unidad (opcional)<input maxLength={16} placeholder="kg, cm, g…" value={d.unidad??''} onChange={e=>cambiar(i,'unidad',e.target.value)}/></label>
        <label className="aa-admin-check"><input type="checkbox" checked={d.obligatorio===true} onChange={e=>cambiar(i,'obligatorio',e.target.checked)}/> Obligatorio</label>
      </div>
      <div className="aa-caracteristica-acciones">
        <button type="button" className="aa-admin-secondary" disabled={i===0} aria-label={`Subir ${d.nombre||'campo'}`} onClick={()=>{const a=[...campos];[a[i-1],a[i]]=[a[i],a[i-1]];onChange(a)}}>↑</button>
        <button type="button" className="aa-admin-secondary" disabled={i===campos.length-1} aria-label={`Bajar ${d.nombre||'campo'}`} onClick={()=>{const a=[...campos];[a[i+1],a[i]]=[a[i],a[i+1]];onChange(a)}}>↓</button>
        <button type="button" className="aa-admin-secondary" onClick={()=>onChange(campos.filter((_,j)=>j!==i))}>Quitar campo</button>
      </div>
    </div>)}
    <button type="button" className="aa-admin-secondary" disabled={campos.length>=12} onClick={()=>onChange([...campos,nuevaCaracteristica()])}>+ Añadir característica</button>
  </section>
}

export function CamposCaracteristicas({esquema,valor,onChange}) {
  const campos=listaCaracteristicas(esquema), valores=listaCaracteristicas(valor)
  if(!campos.length)return null
  return <section className="aa-caracteristicas" aria-label="Información específica de la subcategoría">
    <h3>Características de la subcategoría</h3>
    <div className="aa-admin-formgrid">{campos.map(d=>{
      const v=valores.find(x=>x.clave===d.clave)?.valor??''
      const props={value:v,required:d.obligatorio===true,onChange:e=>onChange(cambiarValor(valores,d.clave,e.target.value))}
      return <label key={d.clave}>{d.nombre}{d.unidad?` (${d.unidad})`:''}{!d.obligatorio?' (opcional)':''}
        {d.tipo==='TEXTO_LARGO'?<textarea rows={3} maxLength={500} {...props}/>:<input type={d.tipo==='NUMERO'?'number':'text'} {...(d.tipo==='NUMERO'?{step:'any'}:{maxLength:120})} {...props}/>}
      </label>
    })}</div>
  </section>
}
