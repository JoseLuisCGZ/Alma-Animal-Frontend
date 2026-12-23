import { useState } from 'react'
import { confirmarOperacion } from './ModalConfirmacion'
import { paletaVariantes, vacioVariantes, tieneVariantes, regenerarVariantes, stockVariantes } from '../utils/variantesBorrador'
import '../styles/alma-variantes-borrador.css'

export default function VariantesBorrador({valor, onChange, bloqueado=false}) {
  const c=valor??vacioVariantes()
  const [nombre,setNombre]=useState(''),[hex,setHex]=useState('#9EB49A'),[talla,setTalla]=useState(''),[error,setError]=useState('')
  const cambiar=datos=>{setError('');const n=regenerarVariantes(c,datos);if(n.colores.length>12||n.tallas.length>12||n.items.length>48){setError('Máximo 12 opciones por tipo y 48 combinaciones.');return}onChange(n)}
  async function modificarEstructura(datos){
    const siguiente=regenerarVariantes(c,datos)
    const pierde=c.items.some(i=>Number(i.stock)>0&&!siguiente.items.some(v=>v.color===i.color&&v.talla===i.talla))
    if(pierde&&!await confirmarOperacion({titulo:'¿Modificar opciones?',mensaje:'Se eliminarán combinaciones que tienen unidades asignadas. Revisa y redistribuye las cantidades antes de guardar.',accion:'Modificar opciones',peligro:true}))return
    cambiar(datos)
  }
  function agregarColor(n,h){n=n.trim();if(!n||n.length>40||!/^#[0-9a-f]{6}$/i.test(h)||c.colores.some(x=>x.nombre.toLowerCase()===n.toLowerCase())){setError('Introduce un nombre distinto y un color hexadecimal válido.');return}cambiar({colores:[...c.colores,{nombre:n,hex:h.toUpperCase()}]});setNombre('')}
  function agregarTalla(t){t=t.trim();if(!t||t.length>30||c.tallas.some(x=>x.toLowerCase()===t.toLowerCase())){setError('Introduce una talla distinta de las existentes.');return}cambiar({tallas:[...c.tallas,t]});setTalla('')}
  return <section className="aa-variantes-borrador" aria-label="Variantes del producto">
    <h2>Variantes de colores y tallas</h2>
    <p className="aa-admin-note">Configuración de prueba: los productos con variantes deben permanecer desactivados hasta integrar las compras.</p>
    {bloqueado&&<p className="aa-admin-note">Desactiva primero el producto y vuelve a abrir el formulario para configurar variantes.</p>}
    <fieldset disabled={bloqueado}>
      <label className="aa-admin-check"><input type="checkbox" checked={c.usaColores} onChange={e=>modificarEstructura({usaColores:e.target.checked})}/> Habilitar selección de colores</label>
      <label className="aa-admin-check"><input type="checkbox" checked={c.usaTallas} onChange={e=>modificarEstructura({usaTallas:e.target.checked})}/> Habilitar selección de tallas</label>
      {c.usaColores&&<div className="aa-variantes-grupo"><h3>Colores disponibles</h3><p className="aa-admin-note">Pulsa un color para agregarlo o crea uno personalizado.</p><div className="aa-variantes-paleta">{paletaVariantes.map(([n,h])=><button type="button" key={n} className="aa-admin-secondary" disabled={c.colores.some(x=>x.nombre.toLowerCase()===n.toLowerCase())} onClick={()=>agregarColor(n,h)}><span className="aa-var-punto" style={{background:h}}/>{n}</button>)}</div>
        <div className="aa-admin-formgrid"><label>Nombre del color personalizado<input value={nombre} maxLength={40} onChange={e=>setNombre(e.target.value)}/></label><label>Color personalizado<input type="color" value={hex} onChange={e=>setHex(e.target.value)}/></label></div><button className="aa-admin-secondary" type="button" onClick={()=>agregarColor(nombre,hex)}>Añadir color personalizado</button>
        <div className="aa-variantes-paleta">{c.colores.map(x=><button key={x.nombre} type="button" className="aa-admin-secondary" aria-label={`Quitar ${x.nombre}`} onClick={()=>modificarEstructura({colores:c.colores.filter(v=>v.nombre!==x.nombre)})}><span className="aa-var-punto" style={{background:x.hex}}/>{x.nombre} ×</button>)}</div></div>}
      {c.usaTallas&&<div className="aa-variantes-grupo"><h3>Tallas disponibles</h3><div className="aa-variantes-paleta">{['XS','S','M','L','XL','XXL'].map(t=><button type="button" className="aa-admin-secondary" key={t} disabled={c.tallas.some(x=>x.toLowerCase()===t.toLowerCase())} onClick={()=>agregarTalla(t)}>{t}</button>)}</div><label>Talla personalizada<input value={talla} maxLength={30} onChange={e=>setTalla(e.target.value)}/></label><button type="button" className="aa-admin-secondary" onClick={()=>agregarTalla(talla)}>Añadir talla</button><div className="aa-variantes-paleta">{c.tallas.map(t=><button key={t} type="button" className="aa-admin-secondary" aria-label={`Quitar talla ${t}`} onClick={()=>modificarEstructura({tallas:c.tallas.filter(x=>x!==t)})}>{t} ×</button>)}</div></div>}
      {tieneVariantes(c)&&<div className="aa-variantes-grupo"><h3>Inventario por combinación</h3>{!c.items.length?<p>Selecciona las opciones para generar las combinaciones.</p>:<div className="aa-admin-tablewrap"><table><thead><tr><th>Color y talla</th><th>Habilitada</th><th>Stock</th></tr></thead><tbody>{c.items.map((i,k)=><tr key={JSON.stringify([i.color,i.talla])}><td>{i.color&&<span className="aa-var-punto" style={{background:c.colores.find(x=>x.nombre===i.color)?.hex}}/>}{[i.color,i.talla].filter(Boolean).join(' · ')}</td><td><input type="checkbox" aria-label={`Habilitar ${i.color} ${i.talla}`} checked={i.activo} onChange={e=>onChange({...c,items:c.items.map((x,j)=>j===k?{...x,activo:e.target.checked}:x)})}/></td><td><input aria-label={`Stock ${i.color} ${i.talla}`} type="number" min="0" max="2147483647" step="1" required value={i.stock} onChange={e=>onChange({...c,items:c.items.map((x,j)=>j===k?{...x,stock:e.target.value}:x)})}/></td></tr>)}</tbody></table></div>}<p><strong>Stock disponible total: {stockVariantes(c)} unidades</strong></p></div>}
      {error&&<p role="alert" className="aa-admin-error">{error}</p>}
    </fieldset>
  </section>
}
