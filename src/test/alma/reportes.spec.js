import { datosReporte } from '../../utils/datosReportes'
describe('Reportes administrativos',()=>{
  const pedidos=[{id:1,estado:'Confirmado',total:12990,clienteCorreo:'privado@example.com',envioDireccion:'Dirección privada',envioRegion:'Valparaíso',envioComuna:'El Quisco',codigoSeguimiento:'OS123',usuarioId:null,detalles:[{productoNombre:'Nostalgia',cantidad:2,subtotal:10000}]},{id:2,estado:'Pendiente de pago',total:5000},{id:3,estado:'Cancelado',total:9000}]
  it('exporta todos los pedidos sin datos de contacto',()=>{
    const hojas=datosReporte('pedidos',[],pedidos)
    expect(hojas[0].filas.length).toBe(3)
    expect(JSON.stringify(hojas)).not.toContain('privado@example.com')
    expect(JSON.stringify(hojas)).not.toContain('Dirección privada')
    expect(hojas[0].filas[0][6]).toBe(12990)
  })
  it('solo considera confirmados y posteriores en el reporte de pedidos confirmados',()=>{
    const [h,d]=datosReporte('ventas',[],pedidos)
    expect(h.filas.length).toBe(1)
    expect(d.filas[0].slice(0,4)).toEqual(['1','Nostalgia',2,10000])
  })
  it('detecta inventario crítico y conserva valores numéricos',()=>{
    const [h]=datosReporte('inventario',[{id:'a',activo:true,precio:12990,stock:4,stockCritico:5},{id:'b',activo:false,stock:0,stockCritico:5}],[])
    expect(h.filas[0][3]).toBe(12990)
    expect(h.filas[0][7]).toBe('Stock bajo')
    expect(h.filas[1][7]).toBe('')
  })
  const cama={id:'cama',nombre:'Cama',codigo:'AA-9',tipoProducto:'ACCESORIO',activo:false,stock:11,stockCritico:3,variantesBorrador:{usaColores:true,usaTallas:false,colores:[{nombre:'Azul',hex:'#0000FF'}],items:[{color:'Azul',talla:'',stock:10,activo:true},{color:'Rojo',talla:'',stock:1,activo:true},{color:'Negro',talla:'',stock:0,activo:true},{color:'Blanco',talla:'',stock:0,activo:false}]}}
  it('informa alertas por combinación aun con stock total superior al umbral',()=>{
    const [h,v,a]=datosReporte('inventario',[cama],[],[])
    expect(h.filas[0][4]).toBe(11);expect(h.filas[0][7]).toBe('2 variante(s) por revisar')
    expect(v.filas.length).toBe(4);expect(a.filas.map(f=>f[3])).toEqual(['Rojo','Negro'])
    expect(a.filas.map(f=>f[7])).toEqual(['Stock bajo','Agotado'])
  })
  it('excluye variantes deshabilitadas de las alertas pero conserva sus filas',()=>{
    const [,v,a]=datosReporte('inventario',[cama],[],[])
    expect(v.filas[3][7]).toBe('Deshabilitada');expect(v.filas[3][10]).toBe('');expect(a.filas.length).toBe(2)
  })
  it('distingue catálogo público y estado administrativo',()=>{
    const p={id:'flor',activo:true,stock:5,tipoProducto:'FLORAL'}
    const [h]=datosReporte('inventario',[p,{...cama,activo:true}],[],[p])
    expect(h.filas[0][10]).toBe('Visible');expect(h.filas[1][6]).toBe('Activo');expect(h.filas[1][10]).toBe('No visible')
  })
  it('no interpreta ausencia de consulta como visibilidad',()=>{
    const [h]=datosReporte('inventario',[cama],[])
    expect(h.filas[0][10]).toBe('No consultada')
  })
  it('incluye variantes y despacho sin una columna de acreditación no verificada',()=>{
    const p={...pedidos[0],detalles:[{productoId:'cama',productoNombre:'Cama',cantidad:1,precioUnitario:18000,subtotal:18000,varianteColor:'Rojo',varianteTalla:'M'}]}
    const [h,d]=datosReporte('pedidos',[],[p])
    expect(h.filas[0].slice(8)).toEqual(['Valparaíso','El Quisco','OS123','Invitado'])
    expect(d.filas[0].slice(4)).toEqual(['Rojo','M',18000,'cama','Confirmado'])
  })
  it('resume importes por estado sin mezclar cancelados con confirmados',()=>{
    const [, , h]=datosReporte('pedidos',[],[{estado:'Confirmado',subtotal:20000,descuento:2000,costoEnvio:3000,total:21000},{estado:'Cancelado',subtotal:10000,descuento:0,costoEnvio:3000,total:13000}])
    expect(h.filas[0]).toEqual(['Todos',2,30000,2000,6000,34000])
    expect(h.filas[1]).toEqual(['Confirmados y posteriores',1,20000,2000,3000,21000])
    expect(h.filas[3]).toEqual(['Cancelados',1,10000,0,3000,13000])
  })
  it('no inventa importes ausentes',()=>{
    const [, , h]=datosReporte('ventas',[],[{estado:'Confirmado',total:21000}])
    expect(h.filas[1]).toEqual(['Confirmados y posteriores',1,null,null,null,21000])
  })
  it('mantiene agotados de productos sin variantes como alerta aunque no haya umbral',()=>{
    const [h,,a]=datosReporte('inventario',[{id:'flor',activo:true,stock:0,stockCritico:null}],[],[])
    expect(h.filas[0][7]).toBe('Agotado');expect(a.filas[0][7]).toBe('Agotado')
  })
})
