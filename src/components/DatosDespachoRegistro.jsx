import { regionesComunas } from '../data/regiones'
export default function DatosDespachoRegistro({ datos, cambiar, prefijo, ocupado }) {
  const comunas = regionesComunas.find(r=>r.region===datos.region)?.comunas ?? []
  const campo = (nombre) => ({ id:`${prefijo}-${nombre}`,name:nombre,value:datos[nombre]??'',onChange:cambiar,disabled:ocupado })
  return <>
    <h3>Datos de despacho</h3>
    <label htmlFor={`${prefijo}-telefono`}>Teléfono (opcional)</label><input {...campo('telefono')} type="tel" maxLength={20} autoComplete="tel"/>
    <label htmlFor={`${prefijo}-fechaNacimiento`}>Fecha de nacimiento (opcional)</label><input {...campo('fechaNacimiento')} type="date" max={new Date().toISOString().slice(0,10)}/>
    <label htmlFor={`${prefijo}-region`}>Región</label><select className="aa-input" {...campo('region')} required><option value="">Selecciona región</option>{regionesComunas.map(r=><option key={r.region}>{r.region}</option>)}</select>
    <label htmlFor={`${prefijo}-comuna`}>Comuna</label><select className="aa-input" {...campo('comuna')} required disabled={ocupado||!datos.region}><option value="">Selecciona comuna</option>{comunas.map(c=><option key={c}>{c}</option>)}</select>
    <label htmlFor={`${prefijo}-direccion`}>Dirección</label><input {...campo('direccion')} maxLength={300} required autoComplete="street-address"/>
    <small>Podrás utilizar otra dirección al comprar.</small>
  </>
}
