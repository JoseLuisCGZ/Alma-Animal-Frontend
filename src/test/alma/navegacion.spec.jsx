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
    nodo = document.createElement('div'); document.body.appendChild(nodo); root = createRoot(nodo)
  })
  afterEach(() => { act(() => root.unmount()); nodo.remove() })
  function render(vista, ruta = '/') {
    act(() => root.render(<MemoryRouter initialEntries={[ruta]}>{vista}</MemoryRouter>))
  }
  function rutas() {
    return <Routes><Route path="/" element={<InicioConRedireccion><Home/></InicioConRedireccion>}/><Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes/>}/><Route path="/informacion-importante" element={<InformacionImportante/>}/></Routes>
  }
  it('mantiene una portada sin catálogo ni preguntas desplegables', () => {
    render(<Home/>); expect(nodo.querySelector('main h1').textContent).toContain('Bienestar inspirado')
    expect(nodo.querySelector('main .aa-product-grid')).toBeNull()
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
