import { confirmarOperacion } from '../../components/ModalConfirmacion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import MiniaturaProducto from '../../components/MiniaturaProducto'
import AdminLayout from '../../components/AdminLayout'
import { obtenerProductosAdministrativos, eliminarProducto } from '../../services/productosService'
import { useDatos, dinero } from './adminUtils'
import { alertasInventario, etiquetaVariante } from '../../utils/alertasVariantes'
import { LineaAlerta } from '../../components/AlertasInventario'

export default function AdminProductos() {
  const { datos, error, cargando, recargar } = useDatos(obtenerProductosAdministrativos)
  const [busqueda,setBusqueda]=useState(''),[filtro,setFiltro]=useState('todos'),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('')
  const productos=(datos??[]).filter(p=>`${p.nombre} ${p.codigo} ${p.categoria}`.toLowerCase().includes(busqueda.toLowerCase())&&(filtro==='todos'||(filtro==='activos'&&p.activo)||(filtro==='inactivos'&&!p.activo)||(filtro==='bajos'&&alertasInventario(p).length>0)))
  async function desactivar(p) {
    if(ocupado||!(await confirmarOperacion({titulo:'¿Desactivar producto?',mensaje:`${p.nombre} dejará de estar disponible en la tienda. Se conservará su historial.`,accion:'Desactivar producto',peligro:true})))return
    setOcupado(true);setMensaje('')
    try{await eliminarProducto(p.id);await recargar()}catch(e){setMensaje(e.message)}finally{setOcupado(false)}
  }
  return <AdminLayout title="Productos e inventario" description="Gestiona disponibilidad, precios y catálogo." action={<Link className="aa-admin-primary" to="/admin/productos/nuevo">Nuevo producto</Link>}>
    <section className="aa-admin-panel">
      <div className="aa-admin-toolbar"><label>Buscar producto<input value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Nombre, código o categoría"/></label><label>Mostrar<select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="todos">Todos</option><option value="activos">Activos</option><option value="inactivos">Desactivados</option><option value="bajos">Stock bajo</option></select></label><button className="aa-admin-secondary" onClick={recargar} disabled={cargando||ocupado}>Actualizar</button></div>
      {(error||mensaje)&&<p className="aa-admin-error" role="alert">{error||mensaje}</p>}
      {cargando?<p>Cargando productos…</p>:datos&&<div className="aa-admin-tablewrap"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{productos.map(p=><tr key={p.id}><td><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,minWidth:150}}><div><strong>{p.nombre}</strong><small>{p.codigo} · {p.tipoProducto==='ACCESORIO'?'Accesorio':`${p.contenidoMl} ml`}</small></div><MiniaturaProducto key={p.imagen??'sin-imagen'} producto={p}/></div></td><td>{p.categoria}</td><td>{dinero(p.precio)}</td><td>{p.stock}{alertasInventario(p).map(a=><LineaAlerta key={JSON.stringify([a.color,a.talla])} alerta={a}/>)}</td><td>{p.activo?'Activo':'Desactivado'}{p.destacado&&<small>Destacado</small>}</td><td><div className="aa-admin-actions">{p.activo&&<Link to={`/productos/${encodeURIComponent(p.id)}`}>Ver</Link>}<Link to={`/admin/productos/${encodeURIComponent(p.id)}/editar`}>{p.activo?'Editar':'Editar / reactivar'}</Link>{p.activo&&<button disabled={ocupado} onClick={()=>desactivar(p)}>Desactivar</button>}</div></td></tr>)}</tbody></table>{!productos.length&&<p>No hay productos que coincidan.</p>}</div>}
    </section>
  </AdminLayout>
}
