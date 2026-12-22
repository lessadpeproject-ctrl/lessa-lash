// Pix estático, BR Code. Valores em centavos até a montagem do campo 54.
export function crc16(text){
 let crc=0xffff
 for(const byte of new TextEncoder().encode(text)){
  crc ^= byte<<8
  for(let i=0;i<8;i++)crc=((crc<<1)^((crc&0x8000)?0x1021:0))&0xffff
 }
 return crc.toString(16).toUpperCase().padStart(4,'0')
}
function tlv(tag,value){
 const len=new TextEncoder().encode(value).length
 if(!len||len>99)throw Error('Campo Pix inválido.')
 return tag+String(len).padStart(2,'0')+value
}
const ascii=(v,max)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,' ').replace(/ +/g,' ').trim().slice(0,max).trim()
export function brCode({key,name,city,cents,txid='***'}){
 const k=String(key||'').trim()
 if(k.length>77||!/^(\d{11}|\d{14}|\+[1-9]\d{7,14}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}|[!-~]+@[a-z0-9.-]+\.[a-z]{2,})$/i.test(k))throw Error('Confira a chave Pix sem pontuação. Para celular use +55 e DDD.')
 if(!Number.isSafeInteger(cents)||cents<1||cents>999999999999||!/^([a-z0-9]{1,25}|\*{3})$/i.test(txid))throw Error('Confira valor e identificação do Pix.')
 const account=tlv('00','br.gov.bcb.pix')+tlv('01',k)
 const payload='000201'+tlv('26',account)+'520400005303986'+tlv('54',(cents/100).toFixed(2))+'5802BR'+tlv('59',ascii(name,25))+tlv('60',ascii(city,15))+tlv('62',tlv('05',txid))+'6304'
 return payload+crc16(payload)
}
export function deposit(studio,service){
 const d=studio.depositConfig
 const total=Math.round(Number(service?.price||0)*100)
 const enabled=d?.enabled??!!studio.pix
 const requested=d?.type==='fixed'?Math.round(d.fixed*100):Math.round(total*(d?.percent??50)/100)
 const cents=enabled?Math.max(0,Math.min(total,requested)):0
 return {cents,amount:cents/100,balance:(total-cents)/100,percent:total?Math.round(10000*cents/total)/100:0}
}
export function paymentLink(value){
 if(!value)return null
 try{
  const u=new URL(value)
  if(u.protocol!=='https:'||u.username||u.password||u.port||[...u.searchParams.keys()].some(k=>/token|secret|api.?key/i.test(k)))return null
  if(/(^|\.)infinitepay\.io$/.test(u.hostname))return {href:u.href,label:'InfinitePay'}
  if(/(^|\.)(mercadopago\.com(\.br)?|mpago\.la)$/.test(u.hostname))return {href:u.href,label:'Mercado Pago'}
 }catch{}
 return null
}
