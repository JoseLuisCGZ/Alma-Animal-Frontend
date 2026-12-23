export const VERSION_CONDICIONES = 'borrador-2026-12-23'
export function datosAceptacion(datos) {
  return {condicionesAceptadas: datos?.condicionesAceptadas === true,
    versionCondiciones: datos?.versionCondiciones ?? null}
}
