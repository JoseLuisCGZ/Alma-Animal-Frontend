import { definicionesValidas, valoresParaCategoria, cambiarValor } from '../../utils/caracteristicas'
const peso={clave:'peso',nombre:'Peso',tipo:'NUMERO',unidad:'kg',obligatorio:false}
describe('Características complementarias',()=>{
  it('normaliza nombre y unidad',()=>expect(definicionesValidas([{...peso,nombre:' Peso ',unidad:' kg '}])).toEqual([peso]))
  it('rechaza claves y nombres duplicados',()=>expect(()=>definicionesValidas([peso,peso])).toThrow())
  it('rechaza tipos desconocidos',()=>expect(()=>definicionesValidas([{...peso,tipo:'otro'}])).toThrow())
  it('solo envía valores de la subcategoría actual',()=>expect(valoresParaCategoria([peso],[{clave:'peso',valor:'1.2'},{clave:'otro',valor:'x'}])).toEqual([{clave:'peso',valor:'1.2'}]))
  it('permite editar un valor sin duplicarlo',()=>expect(cambiarValor([{clave:'peso',valor:'1'}],'peso','2')).toEqual([{clave:'peso',valor:'2'}]))
})
