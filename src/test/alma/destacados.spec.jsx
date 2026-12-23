import { seleccionarDestacados } from '../../components/DestacadosInicio'
const producto = { activo:true, stock:3, destacado:false, nombre:'Demo' }
describe('Selección de productos de inicio', () => {
  it('excluye productos inactivos y agotados', () => {
    expect(seleccionarDestacados([{...producto,activo:false},{...producto,stock:0},producto])).toEqual([producto])
  })
  it('prioriza un destacado por categoría sin mutar la lista', () => {
    const lista = ['A','B','C','D'].map(nombre=>({...producto,nombre,categoria:nombre==='D'?'A':nombre,destacado:nombre==='D'}))
    expect(seleccionarDestacados(lista).map(p=>p.nombre)).toEqual(['D','B','C'])
    expect(lista.map(p=>p.nombre)).toEqual(['A','B','C','D'])
  })
  it('incluye más de tres categorías sin duplicarlas', () => {
    const lista=['A','B','C','D','E'].map(nombre=>({...producto,nombre,categoria:nombre}))
    expect(seleccionarDestacados(lista).length).toBe(5)
  })
  it('normaliza categorías y elige un disponible cuando el destacado está agotado', () => {
    const a={...producto,nombre:'A',categoria:'Flores',stock:0,destacado:true}
    const b={...producto,nombre:'B',categoria:' flores '}, c={...producto,nombre:'C',categoria:'FLORES'}
    expect(seleccionarDestacados([a,b,c])).toEqual([b])
  })
  it('admite un catálogo vacío', () => expect(seleccionarDestacados([])).toEqual([]))
})
