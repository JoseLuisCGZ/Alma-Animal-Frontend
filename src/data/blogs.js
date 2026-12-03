// Contenido editorial provisional, pendiente de aprobación comercial.
export const blogs = [
  {
    slug: 'conocer-los-preparados',
    titulo: 'Cómo leer la ficha de un preparado floral',
    descripcion: 'Qué información conviene revisar antes de seleccionar un producto de la tienda.',
    imagen: '/images/alma-animal/cuidado-animal.webp',
    alt: 'Mujer con un pug y un frasco azul con gotero',
    secciones: [
      { titulo: 'Revisa la información del producto', texto: 'En la ficha individual encontrarás el propósito declarado, el contenido del frasco, los ingredientes y las advertencias disponibles. Si falta información, no deduzcas una indicación a partir de una fotografía.' },
      { titulo: 'Lee las indicaciones y advertencias', texto: 'Consulta las instrucciones específicas del preparado antes de utilizarlo. Si no están disponibles o tienes dudas sobre su adecuación para tu animal, solicita orientación profesional.' },
      { titulo: 'El cuidado veterinario sigue siendo esencial', texto: 'Un preparado floral no reemplaza el diagnóstico ni el tratamiento veterinario. Si tu animal presenta síntomas o cambios preocupantes, consulta a un veterinario.' }
    ]
  },
  {
    slug: 'preparar-tu-pedido',
    titulo: 'Cómo preparar y consultar tu pedido',
    descripcion: 'Una guía breve para utilizar el catálogo, el carrito y las opciones de despacho.',
    imagen: '/images/alma-animal/acompanamiento-animal.webp',
    alt: 'Mujer junto a un bulldog francés y un frasco de gotas',
    secciones: [
      { titulo: 'Selecciona tus productos', texto: 'Explora el catálogo, consulta las fichas y añade al carrito los preparados que quieras revisar. Las cantidades dependen del inventario disponible.' },
      { titulo: 'Completa los datos de despacho', texto: 'Elige una región habilitada y su comuna. El servidor comprueba el precio, el inventario, la tarifa de despacho y el cupón, si corresponde.' },
      { titulo: 'Consulta el estado en Mi cuenta', texto: 'Los pedidos de prueba quedan pendientes de pago y reservan inventario durante 30 minutos. No se realiza un cargo real. Puedes consultar el estado y, cuando corresponda, el código de seguimiento desde tu cuenta.' }
    ]
  }
]
export default blogs
