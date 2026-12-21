export function prepararRespuesta(respuesta) {
  window.fetch.and.callFake(url=>String(url).endsWith('/auth/csrf')
    ? Promise.resolve({status:200,ok:true,json:async()=>({token:'csrf-demo'})})
    : Promise.resolve(respuesta))
}
