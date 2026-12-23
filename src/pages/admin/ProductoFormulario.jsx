import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import EtiquetaFamilia from '../../components/EtiquetaFamilia'
import { obtenerProductoAdministrativo, guardarProductoConImagenes } from '../../services/productosService'
import { obtenerCategoriasGestion } from '../../services/categoriasService'
import { obtenerGaleria } from '../../services/imagenesProductoService'
import SelectorImagenes from '../../components/SelectorImagenes'
import SelectorSubcategoria from '../../components/SelectorSubcategoria'
import { CamposCaracteristicas } from '../../components/CaracteristicasCatalogo'
import VariantesBorrador from '../../components/VariantesBorrador'
import SelectorVariantesCompra from '../../components/SelectorVariantesCompra'
import { vacioVariantes, tieneVariantes, prepararVariantes, stockVariantes } from '../../utils/variantesBorrador'
import { valoresParaCategoria } from '../../utils/caracteristicas'
import { confirmarOperacion } from '../../components/ModalConfirmacion'
import { gruposProducto, grupoInicialProducto, tipoDeGrupo, subcategoriasProducto, categoriaCompatible, cambiarGrupoProducto } from '../../utils/gruposProducto'

const inicial = {grupo:'FLORAL',tipoProducto:'FLORAL',variantesBorrador:vacioVariantes(),caracteristicas:[],material:'',tamanio:'',color:'',nombre:'',descripcion:'',precio:'',precioAnterior:'',descuento:'',stock:'',stockCritico:'3',categoria:'',imagen:'',proposito:'',ingredientes:'',modoUso:'',advertencia:'',contenidoMl:'',activo:true,destacado:false}

export default function ProductoFormulario(){
  const {id}=useParams(), navigate=useNavigate()
  const [f,setF]=useState(inicial), [categorias,setCategorias]=useState([]), [cargando,setCargando]=useState(true), [guardando,setGuardando]=useState(false), [error,setError]=useState(''), [listo,setListo]=useState(false), [original,setOriginal]=useState(null), [fotos,setFotos]=useState([])
  const bloqueo=useRef(false)
  useEffect(()=>{
    let vivo=true
    setCargando(true);setListo(false);setError('');setFotos([]);setOriginal(null)
    Promise.all([obtenerCategoriasGestion(),id?obtenerProductoAdministrativo(id):Promise.resolve(inicial),id?obtenerGaleria(id,true):Promise.resolve([])])
      .then(([c,p,galeria])=>{if(vivo){
        setCategorias(c);setFotos(galeria);setOriginal(id?{tipoProducto:p.tipoProducto,activo:p.activo}:null)
        setF({...inicial,...Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v??''])),grupo:grupoInicialProducto(p,c),stockOriginal:id?p.stock:null})
        setListo(true)
      }}).catch(e=>vivo&&setError(e.message)).finally(()=>vivo&&setCargando(false))
    return()=>{vivo=false}
  },[id])
  const floral=f.tipoProducto==='FLORAL'
  const conVariantes=tieneVariantes(f.variantesBorrador)
  const opciones=subcategoriasProducto(categorias,f.grupo,id?f.categoria:'')
  const incompatible=Boolean(f.categoria&&!categoriaCompatible(categorias,f.grupo,f.categoria,false))
  const cambioTipo=Boolean(id&&original&&f.tipoProducto!==original.tipoProducto)
  const puedeCambiarTipo=!id||original?.activo===false
  const esquema=categorias.find(c=>c.nombre===f.categoria)?.caracteristicas
  const cambiar=(k,v)=>setF(a=>({...a,[k]:v,...(k==='categoria'&&v!==a.categoria?{caracteristicas:[]}: {})}))
  const campo=(k,label,opts={})=><label key={k}>{label}<input name={k} value={f[k]??''} onChange={e=>cambiar(k,e.target.value)} {...opts}/></label>
  const area=(k,label,max=2000,required=false)=><label key={k}>{label}<textarea rows={3} value={f[k]??''} onChange={e=>cambiar(k,e.target.value)} maxLength={max} required={required}/></label>
  async function cambiarGrupo(grupo){
    if(bloqueo.current||grupo===f.grupo)return
    const tipo=tipoDeGrupo(grupo)
    if(id&&tipo!==f.tipoProducto){
      if(!puedeCambiarTipo)return
      if(!await confirmarOperacion({titulo:'¿Cambiar el tipo de producto?',mensaje:'Se limpiarán los campos específicos de la ficha anterior. El servidor comprobará que el producto esté desactivado y no tenga historial de pedidos.',accion:'Cambiar tipo',peligro:true}))return
    }
    setError('');setF(a=>{const nuevo={...cambiarGrupoProducto(a,grupo),caracteristicas:[],...(tipo==='FLORAL'?{variantesBorrador:vacioVariantes()}: {})};return id&&tipo!==original?.tipoProducto?{...nuevo,activo:false,destacado:false}:nuevo})
  }
  async function guardar(e){
    e.preventDefault();if(bloqueo.current||!listo)return
    bloqueo.current=true;setGuardando(true);setError('')
    try{
      if(cambioTipo&&f.activo)throw new Error('Guarda el cambio de tipo con el producto desactivado. Después podrás reactivarlo.')
      if(!f.nombre.trim()||!f.descripcion.trim()||(floral&&!f.advertencia.trim()))throw new Error('Completa los campos obligatorios del producto.')
      if(!categoriaCompatible(categorias,f.grupo,f.categoria,f.activo))throw new Error('Selecciona una subcategoría compatible con el grupo del producto y activa si lo vas a publicar.')
      if(f.precioAnterior!==''&&Number(f.precioAnterior)<Number(f.precio))throw new Error('El precio anterior no puede ser inferior al actual.')
      const {grupo,...producto}=f
      const variantesBorrador=prepararVariantes(f.variantesBorrador)
      if(conVariantes&&f.activo)throw new Error('Guarda el producto con variantes desactivado de la tienda.')
      const datos={...producto,variantesBorrador,caracteristicas:valoresParaCategoria(esquema,f.caracteristicas),stock:conVariantes?stockVariantes(variantesBorrador):Number(f.stock),precio:Number(f.precio),contenidoMl:floral?Number(f.contenidoMl):null,destacado:f.activo&&f.destacado}
      await guardarProductoConImagenes(id,datos,fotos);navigate('/admin/productos')
    }catch(e){setError(e.message)}finally{bloqueo.current=false;setGuardando(false)}
  }
  return <AdminLayout title={id?'Editar producto':'Nuevo producto'} description="Completa únicamente información aprobada para el producto." action={<Link className="aa-admin-secondary" to="/admin/productos">Volver</Link>}>
    {error&&<p role="alert" className="aa-admin-error">{error}</p>}
    {cargando?<p>Cargando…</p>:listo&&<form className="aa-admin-panel aa-admin-form" onSubmit={guardar}><fieldset disabled={guardando}>
      <h2>Información del producto</h2>
      <label>Tipo de producto<select name="grupoProducto" value={f.grupo} disabled={!!id&&floral&&!puedeCambiarTipo} onChange={e=>cambiarGrupo(e.target.value)}>
        {gruposProducto.filter(([g])=>puedeCambiarTipo||tipoDeGrupo(g)===f.tipoProducto).map(([g,n])=><option key={g} value={g}>{n}</option>)}
      </select></label>
      <p className="aa-admin-note">{id?(puedeCambiarTipo?'Puedes corregir el tipo si el producto está desactivado y no tiene historial de pedidos.':'Para corregir el tipo de ficha, desactiva primero el producto desde el listado. Los productos con pedidos no pueden cambiar de tipo.'):'Selecciona primero el grupo principal; solo verás sus subcategorías.'}</p>
      {incompatible&&<p className="aa-admin-error" role="alert">La subcategoría anterior ({f.categoria}) no es compatible con el tipo guardado. Selecciona una compatible para guardar. Si fue creado con el tipo incorrecto, desactívalo desde el listado y vuelve a editarlo. Si tiene historial de pedidos, crea otro producto.</p>}
      {id&&<p>Código asignado: {f.codigo}</p>}
      <div className="aa-admin-formgrid">
        {campo('nombre','Nombre',{required:true,maxLength:100})}
        {floral ? <SelectorSubcategoria opciones={opciones} valor={f.categoria} incompatible={incompatible} disabled={guardando} onChange={v=>cambiar('categoria',v)}/> : <label>Subcategoría<select name="subcategoria" required value={f.categoria} onChange={e=>cambiar('categoria',e.target.value)}>
          <option value="">Seleccionar subcategoría</option>
          {incompatible&&<option value={f.categoria} disabled>{f.categoria} (incompatible)</option>}
          {opciones.map(c=><option key={c.id} value={c.nombre}>{c.nombre}{!c.activo?' (desactivada)':''}</option>)}
        </select></label>}
        {floral&&campo('contenidoMl','Contenido (ml)',{type:'number',min:1,max:2147483647,step:1,required:true})}
      </div>
      {!opciones.length&&<p role="status" className="aa-admin-note">No hay subcategorías activas en este grupo. Un administrador debe crear o activar una antes de publicar.</p>}
      <SelectorImagenes key={id||'nuevo'} fotos={fotos} onChange={setFotos} disabled={guardando}/>
      {f.categoria&&!incompatible&&<div><EtiquetaFamilia categoria={f.categoria} tipoProducto={f.tipoProducto}/></div>}
      {area('descripcion','Descripción',500,true)}
      {floral?<>{area('proposito','Propósito')}{area('ingredientes','Ingredientes')}{area('modoUso','Modo de uso')}{area('advertencia','Advertencias',2000,true)}</>:<><div className="aa-admin-formgrid">{campo('material','Material (opcional)',{maxLength:120})}{campo('tamanio','Tamaño (opcional)',{maxLength:120})}</div>{area('advertencia','Precauciones y cuidados (opcional)')}{f.color&&<p className="aa-admin-note">Color descriptivo anterior: {f.color}. Se conserva hasta incorporar las variantes de compra.</p>}</>}
      <CamposCaracteristicas esquema={esquema} valor={f.caracteristicas} onChange={v=>cambiar('caracteristicas',v)}/>
      {!floral&&<VariantesBorrador valor={f.variantesBorrador} bloqueado={!!id&&original?.activo!==false} onChange={v=>setF(a=>({...a,variantesBorrador:v,...(tieneVariantes(v)?{activo:false,destacado:false}: {})}))}/>}
      {conVariantes&&<SelectorVariantesCompra key={JSON.stringify([f.variantesBorrador.colores,f.variantesBorrador.tallas,f.variantesBorrador.items.map(i=>[i.color,i.talla,i.activo])])} config={f.variantesBorrador} vistaPrevia/>}
      <h2>Precio e inventario</h2><div className="aa-admin-formgrid">{campo('precio','Precio (CLP)',{type:'number',min:0,max:9999999999,step:1,required:true})}{campo('precioAnterior','Precio anterior (opcional)',{type:'number',min:0,max:9999999999,step:1})}{campo('descuento','Etiqueta de oferta (opcional)',{maxLength:20})}{conVariantes?<label>Stock disponible (suma de variantes)<input readOnly value={stockVariantes(f.variantesBorrador)}/></label>:campo('stock','Stock disponible',{type:'number',min:0,max:2147483647,step:1,required:true})}{campo('stockCritico',conVariantes?'Alerta de stock bajo por combinación':'Alerta de stock bajo',{type:'number',min:0,max:2147483647,step:1})}</div>
      <label className="aa-admin-check"><input type="checkbox" disabled={cambioTipo||conVariantes} checked={f.activo} onChange={e=>{cambiar('activo',e.target.checked);if(!e.target.checked)cambiar('destacado',false)}}/> Visible en la tienda</label>
      {cambioTipo&&<p className="aa-admin-note">Guarda el cambio con el producto desactivado. Después podrás reactivarlo.</p>}
      <label className="aa-admin-check"><input type="checkbox" disabled={!f.activo} checked={f.destacado} onChange={e=>cambiar('destacado',e.target.checked)}/> Destacar en la portada</label>
      <p className="aa-admin-note">El stock corresponde a unidades disponibles, sin las ya reservadas. {id&&<>Al abrir este formulario había {f.stockOriginal} unidades. Si el stock cambia, vuelve a abrir el producto antes de guardar.</>}</p>
      <button className="aa-admin-primary" type="submit" disabled={incompatible||!categoriaCompatible(categorias,f.grupo,f.categoria,f.activo)}>{guardando?'Guardando…':'Guardar producto'}</button>
    </fieldset></form>}
  </AdminLayout>
}
