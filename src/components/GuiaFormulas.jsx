import { Link } from 'react-router-dom'
import { formulasAlma, informacionImportante } from '../data/formulasAlma'

export function InformacionImportante({ completa = false }) {
  return <aside className="aa-safety-info" aria-label="Información importante">
    <strong>Información importante antes de elegir</strong>
    <p>{informacionImportante}</p>
    {completa ? <p>Si observas fiebre, dolor, temblores, dificultad para moverse u otros signos físicos, busca atención veterinaria. No elijas un preparado para tratar esos síntomas ni retrases la consulta.</p> : <Link to="/informacion-importante" className="aa-text-link">Leer información importante →</Link>}
  </aside>
}

export function GuiaFormulas({ seleccion = '', alElegir, categorias }) {
  // En el catálogo solo se muestran familias existentes en MySQL.
  const visibles = categorias ? formulasAlma.filter(f => categorias.some(c => c.nombre === f.categoria)) : formulasAlma
  if (!visibles.length) return null
  return <div className="aa-family-guide">
    <div className="aa-section-head"><div><span className="aa-eyebrow">Explora por color</span><h2>Familias de preparados</h2></div></div>
    <p>Los colores identifican las líneas del catálogo, no son indicaciones médicas.</p>
    <div className="aa-family-grid">{visibles.map(f => {
      const estilo = {'--family-bg':f.fondo,'--family-ink':f.texto,'--family-color':f.color}
      const contenido = <><span className="aa-family-dot" aria-hidden="true"/><strong>{f.categoria}</strong><small>{f.resumen}</small></>
      return alElegir ? <button key={f.id} type="button" className="aa-family-choice" style={estilo} aria-pressed={seleccion === f.categoria} onClick={() => alElegir(seleccion === f.categoria ? '' : f.categoria)}>{contenido}</button> : <Link key={f.id} className="aa-family-choice" style={estilo} to={`/productos?categoria=${encodeURIComponent(f.categoria)}`}>{contenido}</Link>
    })}</div>
  </div>
}
