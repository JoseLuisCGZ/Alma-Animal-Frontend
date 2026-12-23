export const paletaVariantes = [['Negro','#222222'],['Blanco','#FFFFFF'],['Gris','#9297A0'],['Beige','#D5C1A4'],['Marrón','#856044'],['Rojo','#C94949'],['Rosado','#E79BB6'],['Naranja','#E98C40'],['Amarillo','#E8CB4D'],['Verde','#6E9B64'],['Celeste','#8DC4E4'],['Azul','#4169B2'],['Violeta','#9663B6'],['Turquesa','#49A9A0']]
export const vacioVariantes = () => ({usaColores:false,usaTallas:false,colores:[],tallas:[],items:[]})
export const tieneVariantes = c => Boolean(c?.usaColores || c?.usaTallas)
export function regenerarVariantes(anterior, cambios) {
  const c={...vacioVariantes(),...anterior,...cambios}
  if(!c.usaColores)c.colores=[]
  if(!c.usaTallas)c.tallas=[]
  const cs=c.usaColores?c.colores.map(x=>x.nombre):[''],ts=c.usaTallas?c.tallas:['']
  const prev=Array.isArray(anterior?.items)?anterior.items:[]
  c.items=tieneVariantes(c)?cs.flatMap(color=>ts.map(talla=>prev.find(x=>x.color===color&&x.talla===talla)??{color,talla,stock:0,activo:true})):[]
  return c
}
export function stockVariantes(c) {
  return (c?.items??[]).filter(i=>i.activo).reduce((a,i)=>a+Number(i.stock||0),0)
}
export function prepararVariantes(c) {
  if(!tieneVariantes(c))return vacioVariantes()
  if((c.usaColores&&!c.colores.length)||(c.usaTallas&&!c.tallas.length)||c.items.length>48||c.colores.length>12||c.tallas.length>12)throw new Error('Completa las opciones de variantes (máximo 48 combinaciones).')
  const items=c.items.map(i=>{const s=Number(i.stock);if(String(i.stock).trim()===''||!Number.isInteger(s)||s<0||s>2147483647)throw new Error('Indica un stock entero válido por combinación.');return {...i,stock:s}})
  const resultado={...c,items}
  if(stockVariantes(resultado)>2147483647)throw new Error('El stock total supera el máximo permitido.')
  return resultado
}
