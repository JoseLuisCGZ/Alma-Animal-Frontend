// El inicio de sesión no restringe el dominio del correo ni la longitud de una clave existente.
export function validarEmailLogin(email) {
  const valor = String(email ?? '').trim()
  if (!valor) return 'Ingrese su correo electrónico'
  if (valor.length > 100) return 'El correo no puede superar los 100 caracteres'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? '' : 'Ingrese un correo válido'
}
export function validarContrasenaLogin(contrasena) {
  return typeof contrasena === 'string' && contrasena.trim() ? '' : 'Ingrese una contraseña'
}
