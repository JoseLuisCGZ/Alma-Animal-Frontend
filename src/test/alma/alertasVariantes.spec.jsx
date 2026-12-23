import { alertasInventario, opcionesCompra } from '../../utils/alertasVariantes'
const config={usaColores:true,usaTallas:true,colores:[{nombre:'Negro',hex:'#222222'},{nombre:'Rojo',hex:'#FF0000'}],tallas:['S','M'],items:[{color:'Negro',talla:'S',stock:20,activo:true},{color:'Negro',talla:'M',stock:1,activo:true},{color:'Rojo',talla:'S',stock:0,activo:true},{color:'Rojo',talla:'M',stock:1,activo:false}]}
const p={id:'cama',nombre:'Cama',activo:true,stock:21,stockCritico:5,variantesBorrador:config}
describe('Alertas y selección de variantes',()=>{
  it('detecta una combinación baja aunque el total sea alto',()=>expect(alertasInventario(p).map(x=>[x.color,x.talla,x.stock])).toEqual([['Negro','M',1],['Rojo','S',0]]))
  it('distingue agotado y excluye combinaciones deshabilitadas',()=>expect(alertasInventario(p).map(x=>x.agotado)).toEqual([false,true]))
  it('incluye el límite exacto',()=>expect(alertasInventario({...p,stockCritico:1}).length).toBe(2))
  it('identifica borradores',()=>expect(alertasInventario({...p,activo:false}).every(x=>x.borrador)).toBeTrue())
  it('conserva alertas de productos normales activos',()=>expect(alertasInventario({activo:true,stock:2,stockCritico:3}).length).toBe(1))
  it('omite productos normales inactivos',()=>expect(alertasInventario({activo:false,stock:0,stockCritico:3})).toEqual([]))
  it('muestra agotados sin umbral',()=>expect(alertasInventario({...p,stockCritico:null}).length).toBe(1))
  it('selecciona combinación concreta y filtra tallas deshabilitadas',()=>{const r=opcionesCompra(config,'Rojo','S');expect(r.tallas).toEqual(['S']);expect(r.item.stock).toBe(0)})
  it('no resuelve una combinación incompleta o deshabilitada',()=>{expect(opcionesCompra(config,'Rojo','M').item).toBeNull();expect(opcionesCompra(config,'Negro','').item).toBeNull()})
})
