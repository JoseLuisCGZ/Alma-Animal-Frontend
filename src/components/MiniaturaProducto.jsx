import { useState } from 'react'
export default function MiniaturaProducto({producto}) {
  const [fallo,setFallo]=useState(false)
  const disponible=typeof producto.imagen==='string'&&producto.imagen.trim()&&!/\/assetsimg\//i.test(producto.imagen)&&!fallo
  const estilo={width:54,height:64,flex:'0 0 54px',objectFit:'contain',background:'#f7f5fa',border:'1px solid #e3deeb',borderRadius:8}
  return disponible?<img src={producto.imagen} alt={`Foto de ${producto.nombre}`} loading="lazy" width={54} height={64} style={estilo} onError={()=>setFallo(true)}/>:<span role="img" aria-label="Sin fotografía" style={{...estilo,display:'grid',placeItems:'center',fontSize:10,textAlign:'center',color:'#53617b'}}>Sin foto</span>
}
