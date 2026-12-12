import { solicitarApi } from './apiService'
export const enviarConsulta = datos => solicitarApi('/contacto', {
  method: 'POST', body: { nombre: datos.nombre.trim(), correo: datos.correo.trim(), comentario: datos.comentario.trim() }
})
export const obtenerConsultas = () => solicitarApi('/contacto', { autenticada: true })
