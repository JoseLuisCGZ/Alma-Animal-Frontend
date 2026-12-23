import { mostrarMediosPago, marcasPago } from '../../utils/mediosPago'
describe('Medios de pago en el pie de página',()=>{
  it('permite ver el diseño en desarrollo',()=>expect(mostrarMediosPago(true,undefined)).toBeTrue())
  it('no anuncia pagos en producción sin verificación explícita',()=>{expect(mostrarMediosPago(false,undefined)).toBeFalse();expect(mostrarMediosPago(false,'false')).toBeFalse();expect(mostrarMediosPago(false,'true')).toBeTrue()})
  it('solo contiene Mercado Pago, Visa y Mastercard',()=>expect(marcasPago.map(m=>m.id)).toEqual(['mercadopago','visa','mastercard']))
})
