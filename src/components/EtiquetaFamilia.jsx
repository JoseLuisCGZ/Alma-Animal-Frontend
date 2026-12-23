import { estiloEtiquetaFamilia } from '../utils/coloresFamilias'

export default function EtiquetaFamilia({ categoria, contenidoMl, tipoProducto = 'FLORAL', colorCategoria }) {
  const estilo = tipoProducto === 'FLORAL' ? estiloEtiquetaFamilia(categoria,colorCategoria) : null
  const texto = categoria || 'Sin categoría'
  const volumen = tipoProducto === 'FLORAL' && contenidoMl > 0 ? ` · ${contenidoMl} ml` : ''
  if (!estilo) return <span className="aa-eyebrow">{texto}{volumen}</span>
  return <span className="aa-family-tag" style={estilo}>
    <span className="aa-family-dot" aria-hidden="true"/>{texto}{volumen}
  </span>
}
