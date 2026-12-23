import { confirmarOperacion } from '../../components/ModalConfirmacion'
import { ocultarWhatsApp } from '../../utils/canalesContacto'
const opciones={titulo:'¿Bloquear usuario?',mensaje:'Se conservarán sus pedidos.',accion:'Bloquear usuario',peligro:true}
describe('Confirmaciones y navegación QA',()=>{
  afterEach(()=>{const d=document.querySelector('.aa-confirmacion');if(d)d.dispatchEvent(new Event('cancel',{cancelable:true}))})
  it('confirma y retira el diálogo',async()=>{const p=confirmarOperacion(opciones);const d=document.querySelector('.aa-confirmacion');expect(d.open).toBeTrue();expect(d.querySelector('h2').textContent).toBe(opciones.titulo);d.querySelector('.aa-confirmacion-aceptar').click();expect(await p).toBeTrue();expect(document.querySelector('.aa-confirmacion')).toBeNull()})
  it('cancelar no confirma',async()=>{const p=confirmarOperacion(opciones);document.querySelector('.aa-confirmacion-cancelar').click();expect(await p).toBeFalse()})
  it('Escape cancela',async()=>{const p=confirmarOperacion(opciones);document.querySelector('.aa-confirmacion').dispatchEvent(new Event('cancel',{cancelable:true}));expect(await p).toBeFalse()})
  it('no abre dos confirmaciones simultáneas',async()=>{const p=confirmarOperacion(opciones);expect(await confirmarOperacion(opciones)).toBeFalse();expect(document.querySelectorAll('.aa-confirmacion').length).toBe(1);document.querySelector('.aa-confirmacion-cancelar').click();expect(await p).toBeFalse()})
  it('oculta WhatsApp en acceso, registro y recuperación',()=>{for(const ruta of ['/login','/registro','/recuperar-cuenta','/confirmar-cuenta','/registro/google'])expect(ocultarWhatsApp(ruta)).toBeTrue();expect(ocultarWhatsApp('/productos')).toBeFalse()})
})
