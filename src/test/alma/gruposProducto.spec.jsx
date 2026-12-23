import { tipoDeGrupo, grupoInicialProducto, subcategoriasProducto, categoriaCompatible, cambiarGrupoProducto } from '../../utils/gruposProducto'
const categorias = [
  {id:1,nombre:'Apego',grupo:'FLORAL',activo:true,orden:0},
  {id:2,nombre:'Camas',grupo:'ACCESORIOS',activo:true,orden:2},
  {id:3,nombre:'Juguetes',grupo:'ACCESORIOS',activo:true,orden:1},
  {id:4,nombre:'Oculta',grupo:'ACCESORIOS',activo:false,orden:0},
  {id:5,nombre:'Otros productos',grupo:'OTROS',activo:true,orden:0}
]
describe('Selección de grupo y subcategoría de productos',()=>{
  it('separa los tres grupos y respeta el orden',()=>{
    expect(subcategoriasProducto(categorias,'FLORAL').map(c=>c.id)).toEqual([1])
    expect(subcategoriasProducto(categorias,'ACCESORIOS').map(c=>c.id)).toEqual([3,2])
    expect(subcategoriasProducto(categorias,'OTROS').map(c=>c.id)).toEqual([5])
  })
  it('los otros productos utilizan la ficha no floral',()=>{
    expect(tipoDeGrupo('OTROS')).toBe('ACCESORIO')
    expect(tipoDeGrupo('ACCESORIOS')).toBe('ACCESORIO')
    expect(tipoDeGrupo('FLORAL')).toBe('FLORAL')
    expect(()=>tipoDeGrupo('invalido')).toThrow()
  })
  it('no ofrece categorías inactivas en altas nuevas',()=>{
    expect(subcategoriasProducto(categorias,'ACCESORIOS').some(c=>c.id===4)).toBeFalse()
    expect(subcategoriasProducto(categorias,'ACCESORIOS','Oculta').some(c=>c.id===4)).toBeTrue()
  })
  it('no permite publicar en una subcategoría inactiva o de otro grupo',()=>{
    expect(categoriaCompatible(categorias,'FLORAL','Camas',false)).toBeFalse()
    expect(categoriaCompatible(categorias,'ACCESORIOS','Oculta',true)).toBeFalse()
    expect(categoriaCompatible(categorias,'ACCESORIOS','Oculta',false)).toBeTrue()
    expect(categoriaCompatible(categorias,'OTROS','Otros productos',true)).toBeTrue()
  })
  it('al cambiar tipo limpia campos incompatibles sin perder datos comerciales',()=>{
    const previo={grupo:'FLORAL',tipoProducto:'FLORAL',categoria:'Apego',contenidoMl:30,advertencia:'Aviso',nombre:'Demo',precio:1000,stock:4}
    const nuevo=cambiarGrupoProducto(previo,'ACCESORIOS')
    expect(nuevo.categoria).toBe('');expect(nuevo.tipoProducto).toBe('ACCESORIO');expect(nuevo.contenidoMl).toBe('');expect(nuevo.advertencia).toBe('')
    expect(nuevo.nombre).toBe('Demo');expect(nuevo.precio).toBe(1000);expect(nuevo.stock).toBe(4);expect(previo.contenidoMl).toBe(30)
  })
  it('conserva características no florales al cambiar entre accesorios y otros',()=>{
    const nuevo=cambiarGrupoProducto({grupo:'ACCESORIOS',tipoProducto:'ACCESORIO',categoria:'Camas',material:'Nylon'},'OTROS')
    expect(nuevo.categoria).toBe('');expect(nuevo.material).toBe('Nylon')
  })
  it('no convierte silenciosamente un producto floral mal clasificado',()=>{
    expect(grupoInicialProducto({tipoProducto:'FLORAL',categoria:'Camas'},categorias)).toBe('FLORAL')
    expect(grupoInicialProducto({tipoProducto:'ACCESORIO',categoria:'Otros productos'},categorias)).toBe('OTROS')
  })
})
