import { Navigate } from 'react-router-dom'
// La ruta antigua no es prueba de pago. El estado solo se consulta al servidor.
export default function CompraExitosa(){return <Navigate to="/mi-cuenta" replace/>}
