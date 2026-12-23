import { colorSubcategoria } from '../../components/SelectorSubcategoria'

describe('Color de subcategorías',()=>{
  it('conserva el color personalizado de la API',()=>expect(colorSubcategoria('#1aBcD2')).toBe('#1aBcD2'))
  it('no inventa un color cuando la categoría no tiene uno',()=>expect(colorSubcategoria(null)).toBeNull())
  it('rechaza formatos no hexadecimales',()=>expect(colorSubcategoria('red')).toBeNull())
})
