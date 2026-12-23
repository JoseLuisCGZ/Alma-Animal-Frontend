import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import DestacadosInicioCarrusel from '../../components/DestacadosInicioCarrusel'
import { guardarCarrito, obtenerCarrito } from '../../services/carritoService'
import { limpiarSesionLocal } from '../../services/sesionService'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const item={id:'qa',nombre:'Prueba',precio:1000,cantidad:1}
const producto={...item,activo:true,stock:2,precio:1200,categoria:'QA'}
describe('Carrito lateral y accesos al desplazar',()=>{
  let nodo,root,anterior,rect
  beforeEach(()=>{
    limpiarSesionLocal(); anterior=obtenerCarrito(); guardarCarrito([item])
    nodo=document.createElement('div'); document.body.appendChild(nodo);root=createRoot(nodo)
    rect=spyOn(Element.prototype,'getBoundingClientRect').and.returnValue({top:0,bottom:180,left:0,right:200,width:200,height:180,x:0,y:0,toJSON(){return {}}})
    spyOn(window,'fetch').and.resolveTo({status:200,ok:true,json:async()=>[producto]})
  })
  afterEach(()=>{act(()=>root.unmount());nodo.remove();guardarCarrito(anterior)})
  function render(){act(()=>root.render(<MemoryRouter><Navbar/></MemoryRouter>))}
  async function abrir(){await act(async()=>{nodo.querySelector('.aa-commerce-actions .aa-cart-trigger').click()})}
  it('solo muestra accesos superiores al inicio y compactos cuando desaparece la cabecera',()=>{
    render();expect(nodo.querySelector('.aa-commerce-actions').getAttribute('data-visible')).toBe('true')
    expect(nodo.querySelector('.aa-nav-compact-access').getAttribute('data-visible')).toBe('false')
    rect.and.returnValue({top:-180,bottom:0,left:0,right:200,width:200,height:180,x:0,y:-180,toJSON(){return {}}})
    act(()=>window.dispatchEvent(new Event('scroll')))
    expect(nodo.querySelector('.aa-commerce-actions').getAttribute('data-visible')).toBe('false')
    expect(nodo.querySelector('.aa-nav-compact-access').getAttribute('data-visible')).toBe('true')
  })
  it('abre un diálogo sin navegar y verifica precio antes de continuar',async()=>{
    render();await abrir();const d=document.querySelector('dialog.aa-cart-drawer')
    expect(d?.open).toBeTrue();expect(d.textContent).toContain('Precio actualizado')
    expect(d.querySelector('a[href="/checkout"]')).not.toBeNull()
    expect(d.querySelector('a[href="/carrito"]')).not.toBeNull()
  })
  it('actualiza cantidades hasta el stock y permite quitar',async()=>{
    render();await abrir();const d=document.querySelector('dialog.aa-cart-drawer')
    act(()=>d.querySelector('[aria-label="Aumentar cantidad de Prueba"]').click())
    expect(obtenerCarrito()[0].cantidad).toBe(2);expect(d.querySelector('[aria-label="Aumentar cantidad de Prueba"]').disabled).toBeTrue()
    act(()=>d.querySelector('[aria-label="Quitar Prueba"]').click());expect(obtenerCarrito().length).toBe(0);expect(d.textContent).toContain('Tu carrito está vacío')
  })
  it('cierra el panel con el botón y recupera el scroll',async()=>{
    const overflow=document.body.style.overflow;render();await abrir();expect(document.body.style.overflow).toBe('hidden')
    act(()=>document.querySelector('[aria-label="Cerrar carrito"]').click());expect(document.querySelector('dialog.aa-cart-drawer')).toBeNull();expect(document.body.style.overflow).toBe(overflow)
  })
  for (const [nombre, cerrar] of [
    ['X', d=>d.querySelector('[aria-label="Cerrar carrito"]').click()],
    ['Escape', d=>d.dispatchEvent(new Event('cancel',{cancelable:true}))],
    ['fondo', d=>d.click()],
    ['Seguir comprando', d=>Array.from(d.querySelectorAll('button')).find(b=>b.textContent==='Seguir comprando').click()]
  ]) {
    it(`restaura el desplazamiento guardado al cerrar mediante ${nombre}`,async()=>{
      render();const posicion={left:window.scrollX,top:window.scrollY,behavior:'instant'}
      const scroll=spyOn(window,'scrollTo');await abrir();scroll.calls.reset()
      act(()=>cerrar(document.querySelector('dialog.aa-cart-drawer')))
      expect(document.querySelector('dialog.aa-cart-drawer')).toBeNull()
      expect(scroll).toHaveBeenCalledWith(posicion)
    })
  }
  it('no restaura el desplazamiento anterior al navegar al despacho',async()=>{
    render();const scroll=spyOn(window,'scrollTo');await abrir();scroll.calls.reset()
    act(()=>document.querySelector('dialog.aa-cart-drawer a[href="/checkout"]').click())
    expect(document.querySelector('dialog.aa-cart-drawer')).toBeNull()
    expect(scroll).not.toHaveBeenCalled()
  })
  it('muestra flechas laterales solo en las direcciones disponibles',()=>{
    act(()=>root.render(<MemoryRouter><div className="aa-home"><DestacadosInicioCarrusel productos={[producto]}/></div></MemoryRouter>))
    const pista=nodo.querySelector('.aa-destacados-pista')
    let posicion=0
    Object.defineProperties(pista,{clientWidth:{configurable:true,value:300},scrollWidth:{configurable:true,value:600},scrollLeft:{configurable:true,get:()=>posicion}})
    act(()=>pista.dispatchEvent(new Event('scroll')))
    expect(nodo.querySelector('.aa-destacados-anterior')).toBeNull()
    expect(nodo.querySelector('.aa-destacados-siguiente')).not.toBeNull()
    posicion=300;act(()=>pista.dispatchEvent(new Event('scroll')))
    expect(nodo.querySelector('.aa-destacados-anterior')).not.toBeNull()
    expect(nodo.querySelector('.aa-destacados-siguiente')).toBeNull()
    expect(nodo.querySelector('.aa-destacados-controles')).toBeNull()
  })
  it('no permite continuar si el producto está agotado',async()=>{
    fetch.and.resolveTo({status:200,ok:true,json:async()=>[{...producto,stock:0}]});render();await abrir()
    const d=document.querySelector('dialog.aa-cart-drawer');expect(d.querySelector('a[href="/checkout"]')).toBeNull();expect(d.textContent).toContain('Producto no disponible')
  })
})
