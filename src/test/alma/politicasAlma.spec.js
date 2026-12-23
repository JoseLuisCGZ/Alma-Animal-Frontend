import { politicasAlma } from '../../data/politicasAlma'
describe('Contenido legal de Alma Animal',()=>{
  it('contiene las tres políticas con secciones',()=>{expect(Object.keys(politicasAlma).sort()).toEqual(['envios','privacidad','terminos']);expect(Object.values(politicasAlma).every(p=>p.titulo&&p.secciones.length>=6)).toBeTrue()})
  it('no supone autorizaciones publicitarias',()=>expect(JSON.stringify(politicasAlma.privacidad)).toContain('No se presume autorización para publicidad'))
  it('distingue reserva y pago',()=>expect(JSON.stringify(politicasAlma.terminos)).toContain('Una reserva pendiente no equivale a un pago recibido'))
  it('no excluye automáticamente el retracto',()=>expect(JSON.stringify(politicasAlma.envios)).toContain('No se presume que un preparado floral esté excluido'))
})
