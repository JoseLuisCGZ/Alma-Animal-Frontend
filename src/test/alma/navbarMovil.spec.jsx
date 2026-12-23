import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { limpiarSesionLocal } from '../../services/sesionService'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Cabecera y menú móvil', () => {
  let nodo, root, borde
  beforeEach(() => {
    limpiarSesionLocal(); borde = 180
    spyOn(Element.prototype, 'getBoundingClientRect').and.callFake(() => ({top:borde-180,bottom:borde,left:0,right:320,width:320,height:180,x:0,y:borde-180,toJSON(){return {}}}))
    nodo = document.createElement('div'); document.body.appendChild(nodo); root = createRoot(nodo)
    act(() => root.render(<MemoryRouter><Navbar/></MemoryRouter>))
  })
  afterEach(() => { act(() => root.unmount()); nodo.remove(); limpiarSesionLocal() })
  function bajar(a) { borde=a; act(() => window.dispatchEvent(new Event('scroll'))) }
  function boton() { return nodo.querySelector('.aa-commerce-toggle') }
  function menu() { return nodo.querySelector('#aa-menu') }
  function visible(selector) { return nodo.querySelector(selector).dataset.visible }
  it('muestra accesos arriba y los traslada al bajar y volver', () => {
    expect(visible('.aa-commerce-actions')).toBe('true')
    expect(visible('.aa-nav-compact-access')).toBe('false')
    bajar(0)
    expect(visible('.aa-commerce-actions')).toBe('false')
    expect(visible('.aa-nav-compact-access')).toBe('true')
    bajar(180)
    expect(visible('.aa-commerce-actions')).toBe('true')
    expect(visible('.aa-nav-compact-access')).toBe('false')
  })
  it('abre el menú independiente y cierra al pulsar fuera', () => {
    act(() => boton().click())
    expect(boton().getAttribute('aria-expanded')).toBe('true')
    expect(menu().classList.contains('aa-menu-open')).toBeTrue()
    act(() => document.body.dispatchEvent(new Event('pointerdown',{bubbles:true})))
    expect(boton().getAttribute('aria-expanded')).toBe('false')
  })
  it('cierra el menú con Escape o al abrir la cuenta', () => {
    act(() => boton().click())
    act(() => boton().dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})))
    expect(boton().getAttribute('aria-expanded')).toBe('false')
    act(() => boton().click())
    act(() => nodo.querySelector('.aa-commerce-actions .aa-nav-account-trigger').click())
    expect(menu().classList.contains('aa-menu-open')).toBeFalse()
    expect(nodo.querySelector('.aa-nav-account-panel')).not.toBeNull()
  })
})
