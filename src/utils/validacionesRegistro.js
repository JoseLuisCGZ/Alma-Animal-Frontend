export function normalizarRun(run){return String(run??'').replace(/[.\s-]/g,'').toUpperCase()}
export function calcularDvRun(numeroRun){const numero=String(numeroRun??'');if(!/^\d{6,8}$/.test(numero))return null;let suma=0,factor=2;for(let i=numero.length-1;i>=0;i--){suma+=Number(numero[i])*factor;factor=factor===7?2:factor+1}const r=11-suma%11;return r===11?'0':r===10?'K':String(r)}
export function runValido(run){const limpio=normalizarRun(run);return /^\d{6,8}[\dK]$/.test(limpio)&&calcularDvRun(limpio.slice(0,-1))===limpio.slice(-1)}
