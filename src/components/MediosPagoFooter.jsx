import { useState } from 'react'
import '../styles/alma-medios-pago.css'
import { mostrarMediosPago, marcasPago } from '../utils/mediosPago'

function Marca({ marca }) {
  const [fallo, setFallo] = useState(false)
  return <span className={`aa-pago-marca ${marca.id === 'mercadopago' ? 'aa-pago-proveedor' : ''}`}>
    {fallo ? <span>{marca.nombre}</span> : <img src={`${import.meta.env.BASE_URL}medios-pago/${marca.archivo}`} alt={marca.nombre} loading="lazy" onError={()=>setFallo(true)}/>}
  </span>
}
export default function MediosPagoFooter() {
  if (!mostrarMediosPago(import.meta.env.DEV, import.meta.env.VITE_MEDIOS_PAGO_HABILITADOS)) return null
  return <section className="aa-medios-pago" aria-label="Medios de pago">
    <h2>Medios de pago</h2>
    <Marca marca={marcasPago[0]}/>
    <div className="aa-pago-tarjetas">{marcasPago.slice(1).map(m=><Marca key={m.id} marca={m}/>)}</div>
  </section>
}
