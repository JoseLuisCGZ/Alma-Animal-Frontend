import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import AceptacionCompra from '../../components/AceptacionCompra'
import { datosAceptacion, VERSION_CONDICIONES } from '../../utils/condicionesCompra'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Aceptación de compra',()=>{
  it('no presupone aceptación ni versión',()=>expect(datosAceptacion({})).toEqual({condicionesAceptadas:false,versionCondiciones:null}))
  it('envía aceptación y versión exactas',()=>expect(datosAceptacion({condicionesAceptadas:true,versionCondiciones:VERSION_CONDICIONES})).toEqual({condicionesAceptadas:true,versionCondiciones:VERSION_CONDICIONES}))
  it('no acepta cadenas como booleano',()=>expect(datosAceptacion({condicionesAceptadas:'true'}).condicionesAceptadas).toBeFalse())
  it('muestra enlaces y casilla no marcada',()=>{
    const nodo=document.createElement('div');document.body.appendChild(nodo);const root=createRoot(nodo)
    try {
      const cambiar=jasmine.createSpy('cambiar');act(()=>root.render(<MemoryRouter><AceptacionCompra aceptadas={false} cambiar={cambiar} ocupado={false}/></MemoryRouter>))
      const input=nodo.querySelector('input');expect(input.checked).toBeFalse();expect(input.required).toBeTrue()
      expect(nodo.querySelectorAll('a').length).toBe(3);act(()=>input.click());expect(cambiar).toHaveBeenCalledWith(true)
    }finally{act(()=>root.unmount());nodo.remove()}
  })
})
