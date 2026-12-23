import { useState } from 'react'
import { opcionesCompra } from '../utils/alertasVariantes'
import { tieneVariantes } from '../utils/variantesBorrador'
import '../styles/alma-selector-variantes-compra.css'

export default function SelectorVariantesCompra({config, vistaPrevia=false, onSeleccion}) {
  const [color,setColor]=useState(''), [talla,setTalla]=useState('')
  if(!tieneVariantes(config))return null
  const {colores,tallas,item}=opcionesCompra(config,color,talla)
  const completa=(!config.usaColores||Boolean(color))&&(!config.usaTallas||Boolean(talla))
  const stock=completa&&item?Number(item.stock):0
  return <section className="aa-variantes-compra" aria-label={vistaPrevia?'Vista previa de variantes':'Variantes del producto'}>
    {vistaPrevia&&<><h3>Vista previa: selección del cliente</h3><p>Simulación de la ficha pública. No crea pedidos ni modifica el inventario.</p></>}
    {config.usaColores&&<><p><strong>Color:</strong> {color||'Selecciona un color'}</p><div className="aa-variantes-opciones" role="group" aria-label="Colores disponibles">{colores.map(c=><button type="button" key={c.nombre} aria-pressed={color===c.nombre} className="aa-variante-opcion" onClick={()=>{setColor(c.nombre);setTalla('');onSeleccion?.({color:c.nombre,talla:''})}}><span className="aa-variante-muestra" style={{background:/^#[0-9a-f]{6}$/i.test(c.hex)?c.hex:'#ccc'}} aria-hidden="true"/>{c.nombre}</button>)}</div></>}
    {config.usaTallas&&<><p><strong>Talla:</strong> {talla||'Selecciona una talla'}</p><div className="aa-variantes-opciones" role="group" aria-label="Tallas disponibles">{tallas.map(t=><button type="button" key={t} aria-pressed={talla===t} className="aa-variante-opcion" onClick={()=>{setTalla(t);onSeleccion?.({color,talla:t})}}>{t}</button>)}</div></>}
    <p role="status">{!completa?'Selecciona las opciones del producto.':stock>0?`Disponible · ${stock} unidades`:'Combinación agotada o no disponible.'}</p>
  </section>
}
