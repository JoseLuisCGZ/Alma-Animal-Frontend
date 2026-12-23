import { etiquetaVariante } from '../utils/alertasVariantes'
import '../styles/alma-selector-variantes-compra.css'

export function LineaAlerta({alerta:a}) {
  return <span className="aa-alerta-variante aa-admin-warn">{a.hex&&<span className="aa-variante-muestra" style={{background:/^#[0-9a-f]{6}$/i.test(a.hex)?a.hex:'#ccc'}} aria-hidden="true"/>}{etiquetaVariante(a)&&`${etiquetaVariante(a)} · `}{a.agotado?'Agotado':`Stock bajo: ${a.stock} ud.`}{a.borrador?' (no publicado)':''}</span>
}
