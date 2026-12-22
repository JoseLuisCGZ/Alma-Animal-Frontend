import { obtenerFamilia } from '../data/formulasAlma'

export default function EtiquetaFamilia({ categoria, contenidoMl, tipoProducto = 'FLORAL' }) {
  const familia = tipoProducto === 'FLORAL' ? obtenerFamilia(categoria) : null
  const texto = categoria || 'Sin categoría'
  const volumen = tipoProducto === 'FLORAL' && contenidoMl > 0 ? ` · ${contenidoMl} ml` : ''
  if (!familia) return <span className="aa-eyebrow">{texto}{volumen}</span>
  return <span className="aa-family-tag" style={{'--family-bg': familia.fondo, '--family-ink': familia.texto, '--family-color': familia.color}}>
    <span className="aa-family-dot" aria-hidden="true"/>{texto}{volumen}
  </span>
}
