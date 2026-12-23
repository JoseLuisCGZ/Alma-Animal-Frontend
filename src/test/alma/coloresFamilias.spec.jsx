import { estiloEtiquetaFamilia, familiasVisibles } from '../../utils/coloresFamilias'

describe('Familias de preparados del catálogo',()=>{
  it('usa el color actual de MySQL en una familia nueva',()=>{
    const f=familiasVisibles([{id:4,nombre:'Familia nueva',grupo:'FLORAL',activo:true,color:'#123456',descripcion:'Descripción'}]);
    expect(f.length).toBe(1);expect(f[0].estilo['--family-color']).toBe('#123456');expect(f[0].resumen).toBe('Descripción')
  })
  it('omite categorías de accesorios y desactivadas',()=>{
    expect(familiasVisibles([{id:1,nombre:'Camas',grupo:'ACCESORIOS',activo:true,color:'#123456'},{id:2,nombre:'Oculta',grupo:'FLORAL',activo:false,color:'#123456'}])).toEqual([])
  })
  it('respeta un color eliminado sin restaurar el color antiguo',()=>{expect(estiloEtiquetaFamilia('Apego y separación',null)).toBeNull()})
  it('rechaza colores inválidos',()=>{expect(estiloEtiquetaFamilia('Familia','red')).toBeNull()})
  it('conserva el color histórico solo para respuestas antiguas',()=>{expect(estiloEtiquetaFamilia('Apego y separación',undefined)).not.toBeNull()})
})
