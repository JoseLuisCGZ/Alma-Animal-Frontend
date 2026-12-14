import { Navigate, useSearchParams } from 'react-router-dom'
// La URL nunca acredita un pago. La pantalla protegida consulta al servidor.
export default function CompraExitosa(){
  const [params]=useSearchParams()
  const id=params.get('pedido')
  const valido=/^[1-9]\d*$/.test(id??'')&&Number.isSafeInteger(Number(id))
  return <Navigate to={valido?`/pago/${id}`:'/mi-cuenta'} replace/>
}
