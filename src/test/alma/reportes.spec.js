import { datosReporte } from '../../utils/datosReportes'
describe('Reportes administrativos',()=>{
  const pedidos=[{id:1,estado:'Confirmado',total:12990,clienteCorreo:'privado@example.com',detalles:[{productoNombre:'Nostalgia',cantidad:2,subtotal:10000}]},{id:2,estado:'Pendiente de pago',total:5000},{id:3,estado:'Cancelado',total:9000}]
  it('exporta todos los pedidos sin datos de contacto',()=>{
    const [h]=datosReporte('pedidos',[],pedidos)
    expect(h.filas.length).toBe(3)
    expect(JSON.stringify(h)).not.toContain('privado@example.com')
    expect(h.filas[0][6]).toBe(12990)
  })
  it('solo considera confirmados y posteriores en ventas',()=>{
    const [h,d]=datosReporte('ventas',[],pedidos)
    expect(h.filas.length).toBe(1)
    expect(d.filas[0]).toEqual(['1','Nostalgia',2,10000])
  })
  it('detecta inventario crítico y conserva valores numéricos',()=>{
    const [h]=datosReporte('inventario',[{id:'a',activo:true,precio:12990,stock:4,stockCritico:5},{id:'b',activo:false,stock:0,stockCritico:5}],[])
    expect(h.filas[0][3]).toBe(12990)
    expect(h.filas[0][7]).toBe('Stock bajo')
    expect(h.filas[1][7]).toBe('')
  })
})
