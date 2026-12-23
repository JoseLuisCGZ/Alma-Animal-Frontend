import { vacioVariantes, regenerarVariantes, stockVariantes, prepararVariantes } from '../../utils/variantesBorrador'
describe('Configuración administrativa de variantes',()=>{
  const ejemplo=()=>regenerarVariantes(vacioVariantes(),{usaColores:true,usaTallas:true,colores:[{nombre:'Azul',hex:'#123ABC'}],tallas:['M','L']})
  it('genera una combinación por cada color y talla',()=>expect(ejemplo().items.map(i=>[i.color,i.talla])).toEqual([['Azul','M'],['Azul','L']]))
  it('conserva las cantidades al agregar opciones',()=>{const c=ejemplo();c.items[0].stock=4;expect(regenerarVariantes(c,{tallas:['M','L','XL']}).items[0].stock).toBe(4)})
  it('suma únicamente combinaciones habilitadas',()=>{const c=ejemplo();c.items[0].stock=4;c.items[1].stock=6;c.items[1].activo=false;expect(stockVariantes(c)).toBe(4)})
  it('rechaza stock negativo',()=>{const c=ejemplo();c.items[0].stock=-1;expect(()=>prepararVariantes(c)).toThrow()})
  it('permite productos sin variantes',()=>expect(prepararVariantes(vacioVariantes())).toEqual(vacioVariantes()))
})
