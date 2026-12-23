import { obtenerFamilia, formulasAlma } from '../data/formulasAlma'

export function estiloColorFamilia(color) {
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return null
  return {'--family-bg': `${color}22`, '--family-ink': '#26313b', '--family-color': color}
}

export function estiloEtiquetaFamilia(categoria, colorCategoria) {
  if (colorCategoria !== undefined) return estiloColorFamilia(colorCategoria)
  const f = obtenerFamilia(categoria)
  return f ? {'--family-bg':f.fondo,'--family-ink':f.texto,'--family-color':f.color} : null
}

export function familiasVisibles(categorias) {
  if (!Array.isArray(categorias)) return formulasAlma.map(f=>({...f,estilo:estiloEtiquetaFamilia(f.categoria)}))
  return categorias.filter(c=>c.activo!==false && (c.grupo===undefined||c.grupo==='FLORAL'))
    .flatMap(c=>{
      const estilo=estiloEtiquetaFamilia(c.nombre,c.color)
      return estilo ? [{id:c.id,categoria:c.nombre,resumen:c.descripcion||obtenerFamilia(c.nombre)?.resumen||'Explorar preparados de esta familia.',estilo}] : []
    })
}
