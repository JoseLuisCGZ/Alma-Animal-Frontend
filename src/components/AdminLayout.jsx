import AdminSidebar from './AdminSidebar'
export default function AdminLayout({title,description,action,children}) {
  return <div className="aa-admin-layout"><AdminSidebar/><main className="aa-admin-main"><header className="aa-admin-heading"><div><p className="aa-admin-kicker">ALMA ANIMAL · GESTIÓN</p><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</header>{children}</main></div>
}
