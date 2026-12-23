export const gruposProducto = [
  ['FLORAL', 'Preparados florales'],
  ['ACCESORIOS', 'Accesorios'],
  ['OTROS', 'Otros productos']
]

export function tipoDeGrupo(grupo) {
  if (grupo === 'FLORAL') return 'FLORAL'
  if (grupo === 'ACCESORIOS' || grupo === 'OTROS') return 'ACCESORIO'
  throw new Error('Selecciona un grupo de productos válido.')
}

export function grupoInicialProducto(producto, categorias) {
  if (producto.tipoProducto !== 'ACCESORIO') return 'FLORAL'
  const grupo = categorias.find(c => c.nombre === producto.categoria)?.grupo
  return grupo === 'OTROS' ? 'OTROS' : 'ACCESORIOS'
}

export function subcategoriasProducto(categorias, grupo, actual = '') {
  return categorias.filter(c => c.grupo === grupo && (c.activo === true || c.nombre === actual))
    .sort((a,b) => (Number(a.orden ?? 0) - Number(b.orden ?? 0)) || a.nombre.localeCompare(b.nombre, 'es-CL'))
}

export function categoriaCompatible(categorias, grupo, nombre, publicar) {
  return Boolean(nombre && categorias.some(c => c.nombre === nombre && c.grupo === grupo && (!publicar || c.activo === true)))
}

export function cambiarGrupoProducto(formulario, grupo) {
  const tipoProducto = tipoDeGrupo(grupo)
  if (formulario.grupo === grupo) return formulario
  const datos = {...formulario, grupo, tipoProducto, categoria:''}
  if (tipoProducto !== formulario.tipoProducto) {
    Object.assign(datos, {proposito:'', ingredientes:'', modoUso:'', advertencia:'', contenidoMl:'', material:'', tamanio:'', color:''})
  }
  return datos
}
