export const contactoInicial = { nombre: '', correo: '', comentario: '' }
export function validarContactoAlma(datos) {
  const nombre = String(datos.nombre ?? '').trim()
  const correo = String(datos.correo ?? '').trim()
  const comentario = String(datos.comentario ?? '').trim()
  return {
    nombre: !nombre ? 'Ingresa tu nombre.' : nombre.length > 100 ? 'Máximo 100 caracteres.' : '',
    correo: !correo ? 'Ingresa tu correo.' : correo.length > 100 || !/^[^\s@]+@(gmail\.com|duoc\.cl|profesor\.duoc\.cl)$/i.test(correo) ? 'Ingresa un correo Gmail o Duoc válido de hasta 100 caracteres.' : '',
    comentario: !comentario ? 'Escribe tu consulta.' : comentario.length > 500 ? 'Máximo 500 caracteres.' : ''
  }
}
