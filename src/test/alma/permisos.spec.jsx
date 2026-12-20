import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import AccesosAdmin from '../../components/AccesosAdmin'
import { permiteReporte } from '../../components/ReportesExcel'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Permisos operativos', () => {
  it('vendedor exporta pedidos e inventario, no el reporte de ventas', () => {
    const vendedor = {tipoUsuario:'Vendedor'}
    expect(permiteReporte(vendedor,'pedidos')).toBeTrue()
    expect(permiteReporte(vendedor,'inventario')).toBeTrue()
    expect(permiteReporte(vendedor,'ventas')).toBeFalse()
  })
  it('administrador puede exportar ventas', () => {
    expect(permiteReporte({tipoUsuario:'Administrador'},'ventas')).toBeTrue()
  })
  it('cliente no exporta reportes internos', () => {
    expect(permiteReporte({tipoUsuario:'Cliente'},'pedidos')).toBeFalse()
    expect(permiteReporte(null,'inventario')).toBeFalse()
  })
  it('vendedor tiene accesos de productos y cupones, no tarifas', () => {
    const nodo=document.createElement('div')
    const root=createRoot(nodo)
    try {
      act(()=>root.render(<MemoryRouter><AccesosAdmin admin={false}/></MemoryRouter>))
      expect(nodo.querySelector('a[href="/admin/productos/nuevo"]')).not.toBeNull()
      expect(nodo.querySelector('a[href="/admin?seccion=cupones"]')).not.toBeNull()
      expect(nodo.querySelector('a[href="/admin?seccion=despachos"]')).toBeNull()
    } finally {act(()=>root.unmount())}
  })
})
