import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { MetodoMercadoPago, ResultadoCompra, ResumenPago, AccionesCompraFinal } from '../../components/PagoPresentacion'
import AceptacionCompra from '../../components/AceptacionCompra'
globalThis.IS_REACT_ACT_ENVIRONMENT = true
const pedido={id:30,estado:'Confirmado',subtotal:44978,descuento:4498,costoEnvio:3990,total:44470,cupon:'BIENVENIDA10',detalles:[{productoNombre:'Cama',varianteColor:'Rojo',varianteTalla:'M',cantidad:2,subtotal:44978}]}
describe('Presentación unificada de compra',()=>{
  let nodo,root
  beforeEach(()=>{nodo=document.createElement('div');document.body.appendChild(nodo);root=createRoot(nodo)})
  afterEach(()=>{act(()=>root.unmount());nodo.remove()})
  const render=contenido=>act(()=>root.render(<MemoryRouter>{contenido}</MemoryRouter>))
  it('muestra Mercado Pago y la instrucción de retorno',()=>{render(<MetodoMercadoPago/>);expect(nodo.textContent).toContain('Mercado Pago');expect(nodo.textContent).toContain('Volver a la tienda')})
  it('conserva variante, cantidad y total',()=>{render(<ResumenPago pedido={pedido} confirmado/>);expect(nodo.textContent).toContain('Rojo · M');expect(nodo.textContent).toContain('44.470');expect(nodo.textContent).toContain('Total de la compra')})
  it('no representa una compra pendiente como confirmada',()=>{render(<ResultadoCompra pedido={pedido} confirmado={false} cancelado={false}/>);expect(nodo.textContent).not.toContain('Compra confirmada')})
  it('usa los enlaces correspondientes al invitado y a la cuenta',()=>{render(<AccionesCompraFinal invitado/>);expect(nodo.querySelector('a[href="/pedidos-invitado"]')).not.toBeNull();expect(nodo.querySelector('a[href="/mi-cuenta"]')).toBeNull();render(<AccionesCompraFinal/>);expect(nodo.querySelector('a[href="/mi-cuenta"]')).not.toBeNull()})
  it('no muestra el identificador interno de las condiciones',()=>{render(<AceptacionCompra aceptadas={false} cambiar={()=>{}} ocupado={false}/>);expect(nodo.querySelector('input').checked).toBeFalse();expect(nodo.textContent).not.toContain('borrador');expect(nodo.querySelectorAll('a').length).toBe(3)})
})
