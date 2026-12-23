import '../styles/alma-ux-confirmacion.css'

let activo = false
// Un único diálogo por documento. Devuelve false si ya hay una confirmación abierta.
export function confirmarOperacion({titulo, mensaje, accion='Confirmar', peligro=false}) {
  if (activo) return Promise.resolve(false)
  return new Promise(resolve => {
    const anterior = document.activeElement
    const dialogo = document.createElement('dialog')
    dialogo.className = 'aa-confirmacion'
    dialogo.setAttribute('aria-labelledby','aa-confirmacion-titulo')
    dialogo.setAttribute('aria-describedby','aa-confirmacion-mensaje')
    const icono = document.createElement('span')
    icono.className = `aa-confirmacion-icono${peligro?' peligro':''}`
    icono.textContent = peligro?'!':'?'
    icono.setAttribute('aria-hidden','true')
    const h = document.createElement('h2'); h.id='aa-confirmacion-titulo'; h.textContent=titulo
    const p = document.createElement('p'); p.id='aa-confirmacion-mensaje'; p.textContent=mensaje
    const acciones = document.createElement('div'); acciones.className='aa-confirmacion-acciones'
    const cancelar = document.createElement('button'); cancelar.type='button'; cancelar.textContent='Cancelar'; cancelar.className='aa-confirmacion-cancelar'; cancelar.autofocus=true
    const confirmar = document.createElement('button'); confirmar.type='button'; confirmar.textContent=accion; confirmar.className=`aa-confirmacion-aceptar${peligro?' peligro':''}`
    acciones.append(cancelar, confirmar); dialogo.append(icono,h,p,acciones)
    let terminado=false
    function finalizar(valor) {
      if(terminado)return
      terminado=true; confirmar.disabled=true; cancelar.disabled=true
      if(dialogo.open)dialogo.close()
      dialogo.remove(); activo=false
      if(anterior instanceof HTMLElement && anterior.isConnected)anterior.focus({preventScroll:true})
      resolve(valor)
    }
    cancelar.addEventListener('click',()=>finalizar(false))
    confirmar.addEventListener('click',()=>finalizar(true))
    dialogo.addEventListener('cancel',e=>{e.preventDefault();finalizar(false)})
    dialogo.addEventListener('close',()=>finalizar(false))
    document.body.append(dialogo); activo=true
    try {dialogo.showModal();cancelar.focus()} catch {finalizar(false)}
  })
}
