import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom'
import Home from '../../pages/Home'
import PreguntasFrecuentes from '../../pages/PreguntasFrecuentes'
import InformacionImportante from '../../pages/InformacionImportante'
import { InicioConRedireccion, ScrollAlCambiarPagina } from '../../components/NavegacionPagina'
import { InformacionImportante as AvisoVeterinario } from '../../components/GuiaFormulas'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Navegación independiente de Alma Animal', () => {
  let nodo, root
  beforeEach(() => {
    spyOn(window, 'fetch').and.returnValue(new Promise(() => {}))
    nodo = document.createElement('div'); document.body.appendChild(nodo); root = createRoot(nodo)
  })
  afterEach(() => { act(() => root.unmount()); nodo.remove() })
  function render(vista, ruta = '/') {
    act(() => root.render(<MemoryRouter initialEntries={[ruta]}>{vista}</MemoryRouter>))
  }
  function rutas() {
    return <Routes><Route path="/" element={<InicioConRedireccion><Home/></InicioConRedireccion>}/><Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes/>}/><Route path="/informacion-importante" element={<InformacionImportante/>}/></Routes>
  }
  it('mantiene una portada con una selección breve sin catálogo completo ni preguntas desplegables', async () => {
    const datos = Array.from({length:5}, (_, i) => ({id:`demo-${i}`,nombre:`Producto ${i}`,descripcion:'Demo',precio:12990,stock:2,activo:true,destacado:i===4,contenidoMl:30,categoria:`Categoría ${i===4?0:i}`}))
    fetch.and.returnValue(Promise.resolve({status:200,ok:true,json:async()=>datos}))
    await act(async () => { root.render(<MemoryRouter><Home/></MemoryRouter>) }); expect(nodo.querySelector('main h1').textContent).toContain('Bienestar inspirado')
    expect(nodo.querySelector('main .aa-product-grid')).toBeNull()
    expect(nodo.querySelectorAll('.aa-destacados-grid .aa-product-card').length).toBe(4)
    expect(nodo.querySelector('.aa-destacados-grid').textContent).toContain('Producto 4')
    expect(nodo.querySelector('main details')).toBeNull()
    expect(nodo.querySelector('main .aa-family-guide')).toBeNull()
  })
  it('abre preguntas frecuentes en su propia ruta', () => {
    render(rutas()); const enlace = nodo.querySelector('.aa-menu a[href="/preguntas-frecuentes"]')
    expect(enlace).not.toBeNull(); act(() => enlace.click())
    expect(nodo.querySelector('main h1').textContent).toBe('Preguntas frecuentes')
    expect(nodo.querySelector('main details')).not.toBeNull()
    expect(nodo.querySelector('.aa-menu a[aria-current="page"]').getAttribute('href')).toBe('/preguntas-frecuentes')
  })
  it('abre información importante como página independiente', () => {
    render(rutas(), '/informacion-importante')
    expect(nodo.querySelector('main h1').textContent).toBe('Información importante')
    expect(nodo.querySelector('main .aa-safety-info')).not.toBeNull()
    expect(nodo.querySelector('main .aa-hero')).toBeNull()
  })
  it('redirige un enlace antiguo de preguntas frecuentes', () => {
    render(rutas(), '/#preguntas'); expect(nodo.querySelector('main h1').textContent).toBe('Preguntas frecuentes')
  })
  it('el aviso del catálogo enlaza a la página independiente', () => {
    render(<AvisoVeterinario/>); expect(nodo.querySelector('a').getAttribute('href')).toBe('/informacion-importante')
  })
  it('no reinicia el scroll al cambiar solo un filtro', () => {
    const scroll = spyOn(window, 'scrollTo')
    render(<><ScrollAlCambiarPagina/><Link to="/productos?q=demo">Filtrar</Link><Link to="/contacto">Contacto</Link></>, '/productos')
    expect(scroll.calls.count()).toBe(1)
    act(() => nodo.querySelector('a').click()); expect(scroll.calls.count()).toBe(1)
    act(() => nodo.querySelectorAll('a')[1].click()); expect(scroll.calls.count()).toBe(2)
  })
})
