import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import VigilanteSesion from './components/VigilanteSesion.jsx'
import './styles/base.css'
import './styles/alma.css'
import './styles/alma-admin.css'
createRoot(document.getElementById('root')).render(<StrictMode><VigilanteSesion/><App/></StrictMode>)
