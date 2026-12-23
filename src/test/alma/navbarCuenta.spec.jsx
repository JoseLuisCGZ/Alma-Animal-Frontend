import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { guardarSesion, limpiarSesionLocal } from '../../services/sesionService'
import { nombreCorto } from '../../components/MenuCuentaNavbar'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Navegación pública y cuenta',()=>{
  let nodo, root
  beforeEach(()=>{limpiarSesionLocal();spyOn(Element.prototype,'getBoundingClientRect').and.returnValue({top:0,bottom:180,left:0,right:200,width:200,height:180,x:0,y:0,toJSON(){return {}}});nodo=document.createElement('div');document.body.appendChild(nodo);root=createRoot(nodo)})
  afterEach(()=>{act(()=>root.unmount());nodo.remove();limpiarSesionLocal()})
  const render=()=>act(()=>root.render(<MemoryRouter initialEntries={['/productos']}><Navbar/></MemoryRouter>))
  const abrir=()=>act(()=>nodo.querySelector('.aa-commerce-actions .aa-nav-account-trigger').click())
  it('destaca Inicio y elimina accesos redundantes del menú principal',()=>{
    render();expect(nodo.querySelector('.aa-commerce-home-link').getAttribute('href')).toBe('/')
    expect(nodo.querySelector('.aa-menu a[href="/productos"]')).not.toBeNull()
    expect(nodo.querySelector('.aa-menu a[href="/ofertas"]')).toBeNull()
    expect(nodo.querySelector('.aa-menu a[href="/registro"]')).toBeNull()
    expect(nodo.querySelector('.aa-menu').textContent).not.toContain('Salir')
  })
  it('muestra acceso, registro y recuperación solo al abrir cuenta',()=>{
    render();expect(nodo.querySelector('.aa-nav-account-panel')).toBeNull();abrir()
    for(const ruta of ['/login','/registro','/recuperar-cuenta','/pedidos-invitado']) expect(nodo.querySelector(`.aa-nav-account-panel a[href="${ruta}"]`)).not.toBeNull()
  })
  it('muestra nombre abreviado y enlaces del cliente autenticado',()=>{
    guardarSesion({id:1,nombre:'José Luis Alejandro',tipoUsuario:'Cliente'},Date.now()+3600000);render();abrir()
    expect(nodo.querySelector('.aa-commerce-actions .aa-nav-account-trigger').textContent).toContain('José Luis')
    expect(nodo.querySelector('.aa-nav-account-panel a[href="/mi-cuenta?seccion=pedidos"]')).not.toBeNull()
    expect(nodo.querySelector('.aa-nav-account-logout')).not.toBeNull()
    expect(nodo.querySelector('.aa-nav-account-panel a[href="/registro"]')).toBeNull()
  })
  it('ofrece panel al equipo sin mezclar pedidos personales',()=>{
    guardarSesion({id:2,nombre:'Vendedor',tipoUsuario:'Vendedor'},Date.now()+3600000);render();abrir()
    expect(nodo.querySelector('.aa-nav-account-panel a[href="/admin"]')).not.toBeNull()
    expect(nodo.querySelector('.aa-nav-account-panel a[href="/mi-cuenta?seccion=pedidos"]')).toBeNull()
  })
  it('cierra al pulsar Escape y al hacer clic fuera',()=>{
    render();abrir();const boton=nodo.querySelector('.aa-commerce-actions .aa-nav-account-trigger')
    act(()=>boton.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})))
    expect(nodo.querySelector('.aa-nav-account-panel')).toBeNull();abrir()
    act(()=>document.body.dispatchEvent(new Event('pointerdown',{bubbles:true})))
    expect(nodo.querySelector('.aa-nav-account-panel')).toBeNull()
  })
  it('no utiliza el correo como sustituto de un nombre ausente',()=>expect(nombreCorto({correo:'demo@example.com'})).toBe('Mi cuenta'))
})
