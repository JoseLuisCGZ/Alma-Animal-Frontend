import { seleccionarDestacados } from '../../components/DestacadosInicio'
const producto = { activo:true, stock:3, destacado:false, nombre:'Demo' }
describe('Selección de productos de inicio', () => {
  it('excluye productos inactivos y agotados', () => {
    expect(seleccionarDestacados([{...producto,activo:false},{...producto,stock:0},producto])).toEqual([producto])
  })
  it('prioriza destacados y limita a tres sin mutar la lista', () => {
    const lista = ['A','B','C','D'].map(nombre=>({...producto,nombre,destacado:nombre==='D'}))
    expect(seleccionarDestacados(lista).map(p=>p.nombre)).toEqual(['D','A','B'])
    expect(lista.map(p=>p.nombre)).toEqual(['A','B','C','D'])
  })
  it('admite un catálogo vacío', () => expect(seleccionarDestacados([])).toEqual([]))
})
