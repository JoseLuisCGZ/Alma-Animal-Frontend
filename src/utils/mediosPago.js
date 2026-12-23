// Producción: mostrar solo después de verificar los medios de la cuenta comercial.
export const mostrarMediosPago = (dev, habilitado) => dev === true || habilitado === 'true'
export const marcasPago = [
  {id:'mercadopago', nombre:'Mercado Pago', archivo:'mercadopago.png'},
  {id:'visa', nombre:'Visa', archivo:'visa.gif'},
  {id:'mastercard', nombre:'Mastercard', archivo:'master.gif'}
]
