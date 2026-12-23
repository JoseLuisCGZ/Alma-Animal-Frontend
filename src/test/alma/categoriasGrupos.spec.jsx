import { guardarCategoria } from '../../services/categoriasService'
import { grupos } from '../../pages/admin/AdminCategorias'

describe('Grupos de categorías',()=>{
  it('mantiene tres grupos principales en el orden acordado',()=>expect(grupos.map(g=>g[0])).toEqual(['FLORAL','ACCESORIOS','OTROS']))
  it('rechaza grupo inválido antes de enviar la solicitud',()=>expect(()=>guardarCategoria(null,{nombre:'Nueva',orden:0,activo:true,grupo:'OTRO'})).toThrow())
  it('rechaza un color que no es hexadecimal',()=>expect(()=>guardarCategoria(null,{nombre:'Nueva',orden:0,activo:true,grupo:'FLORAL',color:'red'})).toThrow())
  it('rechaza una descripción demasiado extensa',()=>expect(()=>guardarCategoria(null,{nombre:'Nueva',orden:0,activo:true,grupo:'FLORAL',descripcion:'a'.repeat(251)})).toThrow())
})
