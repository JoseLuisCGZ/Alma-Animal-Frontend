import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import VigilanteSesion from './components/VigilanteSesion.jsx'
import { eliminarTokenHeredado, sincronizarSesion } from './services/sesionService'
import 'bootstrap/dist/css/bootstrap-grid.min.css'
import './styles/base.css'
import './styles/alma.css'
import './styles/alma-admin.css'
import './styles/alma-ux.css'
import './styles/alma-tienda-v2.css'
import './styles/alma-movil-legal.css'
const root=createRoot(document.getElementById('root'))
eliminarTokenHeredado()
root.render(<p role="status" style={{padding:'2rem'}}>Cargando Alma Animal…</p>)
sincronizarSesion().finally(()=>root.render(<StrictMode><VigilanteSesion/><App/></StrictMode>))
