import { useEffect, useRef, useState } from 'react'
import ProductoCard from './ProductoCard'
import { agregarAlCarrito } from '../services/carritoService'
import '../styles/alma-destacados-carrusel.css'

export default function DestacadosInicioCarrusel({ productos }) {
  const pista = useRef(null)
  const anterior = useRef(null), siguiente = useRef(null)
  const [limites, setLimites] = useState({izquierda:false,derecha:false})
  useEffect(() => {
    const el=pista.current
    if (!el) return
    function medir(){
      const maximo=Math.max(0,el.scrollWidth-el.clientWidth)
      const izquierda=el.scrollLeft>2, derecha=el.scrollLeft<maximo-2
      if ((!izquierda && anterior.current === document.activeElement) || (!derecha && siguiente.current === document.activeElement)) {
        el.focus({preventScroll:true})
      }
      setLimites(a=>a.izquierda===izquierda&&a.derecha===derecha?a:{izquierda,derecha})
    }
    medir()
    const obs=typeof ResizeObserver!=='undefined'?new ResizeObserver(medir):null
    obs?.observe(el)
    el.addEventListener('scroll',medir,{passive:true})
    window.addEventListener('resize',medir)
    return ()=>{obs?.disconnect();el.removeEventListener('scroll',medir);window.removeEventListener('resize',medir)}
  },[productos])
  function mover(direccion){
    const el=pista.current, tarjeta=el?.firstElementChild
    if (!tarjeta) return
    const gap=parseFloat(getComputedStyle(el).columnGap)||0
    const reducido=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({left:direccion*(tarjeta.getBoundingClientRect().width+gap),behavior:reducido?'instant':'smooth'})
  }
  return <div className="aa-destacados-carrusel" role="region" aria-label="Productos destacados por categoría">
    <div ref={pista} className="aa-destacados-grid aa-destacados-pista" tabIndex={0} aria-label="Desplaza para explorar los productos destacados" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();mover(e.key==='ArrowRight'?1:-1)}}}>
      {productos.map(p=><div key={p.id} className="aa-destacados-slide"><ProductoCard producto={p} onAgregar={agregarAlCarrito}/></div>)}
    </div>
    {limites.izquierda&&<button ref={anterior} type="button" className="aa-destacados-flecha aa-destacados-anterior" aria-label="Destacados anteriores" onClick={()=>mover(-1)}>‹</button>}
    {limites.derecha&&<button ref={siguiente} type="button" className="aa-destacados-flecha aa-destacados-siguiente" aria-label="Destacados siguientes" onClick={()=>mover(1)}>›</button>}
  </div>
}
