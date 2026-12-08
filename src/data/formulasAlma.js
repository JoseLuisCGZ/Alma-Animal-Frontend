export const informacionImportante = "Antes de adquirir una fórmula floral, consulta a un veterinario y cuenta con su evaluación y diagnóstico cuando corresponda. Estas fórmulas no sustituyen el diagnóstico, la atención ni los tratamientos veterinarios. No se ha establecido su eficacia clínica para tratar enfermedades o alteraciones de conducta."

// Identidad visual provisional, no clasificación diagnóstica.
export const formulasAlma = [
  {
    "id": "nostalgia",
    "categoria": "Apego y separación",
    "color": "#B8A3D1",
    "fondo": "#F0EAF7",
    "texto": "#4E3769",
    "nombre": "Fórmula de Nostalgia",
    "resumen": "Ausencias, viajes y pérdida de una persona cercana.",
    "descripcion": "Preparado floral de la línea de apego y separación. Su temática son los cambios en la rutina de animales que han dejado de convivir con una persona importante, por ejemplo, por un viaje, separación o fallecimiento. No se presenta como un tratamiento para la ansiedad por separación.",
    "proposito": "Apego, ausencias y cambios de convivencia.",
    "advertencia": "Si el animal deja de comer, se aísla o presenta cambios persistentes de conducta, consulta a un veterinario."
  },
  {
    "id": "caracter",
    "categoria": "Convivencia y conducta",
    "color": "#CB8D7B",
    "fondo": "#F9ECE7",
    "texto": "#713D32",
    "nombre": "Fórmula de Mal Carácter",
    "resumen": "Celos y dificultades de convivencia.",
    "descripcion": "Preparado floral de la línea de convivencia y conducta. Su temática son las situaciones que la familia percibe como celos, irritabilidad o dificultades de adaptación en la convivencia. No se presenta como un tratamiento para la agresividad ni sustituye una evaluación profesional del comportamiento.",
    "proposito": "Convivencia y adaptación a situaciones cotidianas.",
    "advertencia": "Si hay agresividad, miedo intenso o cambios repentinos de conducta, busca evaluación veterinaria y orientación profesional de comportamiento."
  },
  {
    "id": "rigidez",
    "categoria": "Tensión y calma",
    "color": "#8CAEC4",
    "fondo": "#EAF2F7",
    "texto": "#2D5269",
    "nombre": "Fórmula para la Rigidez",
    "resumen": "Situaciones de excitación e inquietud.",
    "descripcion": "Preparado floral de la línea de tensión y calma, cuyo nombre corresponde a la temática propuesta por Alma Animal. Se relaciona con situaciones de inquietud o excitación. No está destinado a tratar contracturas, dolor, rigidez física ni pérdida de movilidad.",
    "proposito": "Temática de inquietud y situaciones de excitación.",
    "advertencia": "La rigidez física, las contracturas o la pérdida de movilidad necesitan atención veterinaria. No asumas que son de origen emocional."
  },
  {
    "id": "temblores",
    "categoria": "Miedos e inseguridad",
    "color": "#DFC17B",
    "fondo": "#FBF3DE",
    "texto": "#624B17",
    "nombre": "Fórmula para Temblores",
    "resumen": "Temores a personas, lugares o situaciones.",
    "descripcion": "Preparado floral de la línea de miedos e inseguridad. Su temática son las situaciones de temor frente a personas, lugares o circunstancias. Los temblores son un signo clínico que puede tener diversas causas; este preparado no está destinado a tratarlos ni a sustituir su evaluación veterinaria.",
    "proposito": "Temática de miedos e inseguridad.",
    "advertencia": "Los temblores requieren evaluación veterinaria. Si son intensos o aparecen junto con debilidad, dolor, convulsiones o pérdida de movilidad, busca atención veterinaria urgente."
  }
]

export function obtenerFamilia(categoria) {
  const clave = String(categoria ?? "").trim().toLocaleLowerCase("es-CL")
  return formulasAlma.find(f => f.categoria.toLocaleLowerCase("es-CL") === clave) ?? null
}

export function datosBorradorFormula(id) {
  const f = formulasAlma.find(item => item.id === id)
  if (!f) return null
  return { nombre: f.nombre, categoria: f.categoria, descripcion: f.descripcion, proposito: f.proposito, advertencia: `${informacionImportante} ${f.advertencia}`, activo: false, destacado: false }
}
