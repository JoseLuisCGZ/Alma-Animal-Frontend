import { Link } from 'react-router-dom'

export default function AccesosAdmin({ admin }) {
  const opciones = [
    ['Pedidos', 'Revisa las compras y prepara los despachos.', '/admin/boletas'],
    ['Productos', 'Gestiona el catálogo, precios e inventario.', '/admin/productos'],
    ['Añadir producto', 'Publica un nuevo preparado en la tienda.', '/admin/productos/nuevo'],
    ['Cupones', 'Configura descuentos para tus clientes.', '/admin?seccion=cupones'],
    ...(admin ? [['Despachos', 'Gestiona regiones y tarifas de envío.', '/admin?seccion=despachos']] : [])
  ]
  return <section className="aa-admin-panel aa-admin-accesos" aria-labelledby="admin-accesos-titulo">
    <h2 id="admin-accesos-titulo">Accesos rápidos</h2>
    <div className="row g-3">{opciones.map(([titulo, descripcion, ruta]) => <div className="col-12 col-sm-6 col-xl-4" key={ruta}><Link className="aa-admin-acceso" to={ruta}><strong>{titulo}</strong><span>{descripcion}</span><span className="aa-admin-acceso-enlace">Abrir sección <span aria-hidden="true">→</span></span></Link></div>)}</div>
  </section>
}
