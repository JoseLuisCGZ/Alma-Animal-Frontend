import { formulasAlma, obtenerFamilia, datosBorradorFormula } from '../../data/formulasAlma'

describe('Familias de Alma Animal', () => {
  it('define cuatro categorías únicas con colores', () => {
    expect(formulasAlma.length).toBe(4)
    expect(new Set(formulasAlma.map(f => f.categoria)).size).toBe(4)
    expect(formulasAlma.every(f => /^#[0-9A-F]{6}$/.test(f.color))).toBeTrue()
  })
  it('reconoce categorías por nombre y conserva las antiguas sin color', () => {
    expect(obtenerFamilia('  APEGO Y SEPARACIÓN  ').id).toBe('nostalgia')
    expect(obtenerFamilia('Preparados florales')).toBeNull()
  })
  it('crea borradores inactivos sin inventar precio, volumen ni stock', () => {
    for (const f of formulasAlma) {
      const b = datosBorradorFormula(f.id)
      expect(b.activo).toBeFalse()
      expect(b.destacado).toBeFalse()
      expect(b.precio).toBeUndefined()
      expect(b.stock).toBeUndefined()
      expect(b.contenidoMl).toBeUndefined()
      expect(b.descripcion.length).toBeLessThanOrEqual(500)
      expect(b.advertencia.length).toBeLessThanOrEqual(2000)
    }
  })
  it('no genera una plantilla desconocida', () => expect(datosBorradorFormula('desconocida')).toBeNull())
})
