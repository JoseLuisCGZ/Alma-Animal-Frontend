export const TIPOS_CARACTERISTICA = [['TEXTO','Texto'],['NUMERO','Número'],['TEXTO_LARGO','Texto largo']]
export function listaCaracteristicas(v) { return Array.isArray(v) ? v : [] }
export function nuevaCaracteristica() {
  return {clave:crypto.randomUUID().replace(/-/g,''),nombre:'',tipo:'TEXTO',unidad:'',obligatorio:false}
}
export function definicionesValidas(datos) {
  const nombres=new Set(),claves=new Set()
  if(!Array.isArray(datos)||datos.length>12)throw new Error('Se permiten hasta 12 características.')
  return datos.map(d=>{
    const nombre=String(d.nombre??'').trim(),unidad=String(d.unidad??'').trim(),clave=String(d.clave??'')
    const normal=nombre.toLowerCase()
    if(!nombre||nombre.length>60||unidad.length>16||! /^[a-z0-9_]{1,40}$/.test(clave)||!TIPOS_CARACTERISTICA.some(([t])=>t===d.tipo)||nombres.has(normal)||claves.has(clave))throw new Error('Revisa los nombres, tipos y unidades de las características; no se admiten duplicados.')
    nombres.add(normal);claves.add(clave)
    return {clave,nombre,tipo:d.tipo,unidad,obligatorio:d.obligatorio===true}
  })
}
export function valoresParaCategoria(esquema, valores) {
  return listaCaracteristicas(esquema).map(d=>({clave:d.clave,valor:String(listaCaracteristicas(valores).find(v=>v.clave===d.clave)?.valor??'').trim()}))
}
export function cambiarValor(valores, clave, valor) {
  return [...listaCaracteristicas(valores).filter(v=>v.clave!==clave),{clave,valor}]
}
