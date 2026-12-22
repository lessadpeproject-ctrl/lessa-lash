import {brCode,paymentLink} from './pix-brcode.js'
import {esc,money} from './ui-utils.js'

export const categories=['Extensão de Cílios','Manutenção','Sobrancelhas','Cuidados & Remoção']
export const week=[1,2,3,4,5,6,0]
export const photos=['mapping-wispy-brasileiro','mapping-natural','mapping-fox','mapping-boneca','mapping-gatinho','mapping-esquilo','brow-lamination-editorial','bancada-app-caderno-lifestyle','capa-kit-lash']
export const models=[
 ['Fio a Fio Clássico',0,1,90,130,25,'Um fio por cílio para um acabamento leve e natural.'],
 ['Volume Brasileiro Y',0,0,120,160,20,'Fios em Y para dar volume com textura e leveza.'],
 ['Volume Egípcio W',0,5,120,175,20,'Fios em W para um desenho cheio e definido.'],
 ['Volume Russo',0,3,150,210,20,'Leques finos para um volume uniforme.'],
 ['Fox Eye',0,2,120,165,20,'Desenho alongado em direção às têmporas.'],
 ['Wispy / Efeito Rímel',0,0,135,180,20,'Picos de comprimentos variados para um olhar marcado.'],
 ['Mega Volume',0,3,180,250,20,'Leques densos com acabamento intenso.'],
 ['Boneca',0,3,120,160,20,'Comprimento maior no centro para abrir o olhar.'],
 ['Gatinho',0,4,115,155,20,'Alongamento gradual no canto externo.'],
 ['Lash Lifting',3,1,75,130,45,'Curvatura dos cílios naturais, sem extensões.'],
 ['Manutenção 15 dias',1,4,75,95,15,'Reposição de fios para renovar o desenho.'],
 ['Manutenção 20 dias',1,5,90,110,20,'Revisão da extensão e preenchimento de falhas.'],
 ['Remoção Segura',3,7,40,55,30,'Retirada profissional das extensões.'],
 ['Design de Sobrancelhas',2,6,40,50,25,'Marcação e definição do desenho natural.'],
 ['Design + Henna',2,6,60,75,25,'Modelagem com preenchimento temporário em henna.'],
 ['Brow Lamination',2,6,80,145,45,'Alinhamento dos fios com efeito penteado.']
].map(([name,c,p,duration,price,interval,description])=>({name,category:categories[c],image:photos[p],duration,price,interval,description,featured:false,visibleOnSite:true}))

export function enrich(s){
 const i=models.findIndex(m=>m.name.toLowerCase()===s.name.toLowerCase())
 const example=i>=0?i:({'volume brasileiro':1,'manutenção':10,'fio a fio':0})[s.name.toLowerCase()]
 const base=Number.isInteger(example)?models[example]:{category:categories[0],description:'',image:photos[1]}
 return {visibleOnSite:true,featured:false,...base,...s}
}
export function normalize(db){
 db.services=db.services.map(enrich)
 if(db.studio.loyaltyConfig?.enabled)for(const c of db.clients||[])c.cardRef??=crypto.randomUUID().slice(0,8)
 const s=db.studio
 s.openSlots??=[]
 s.pause??={enabled:false,start:'12:00',end:'13:30'}
 s.loyaltyConfig??={enabled:false,goal:6,auto:true,reward:'Design de Sobrancelhas grátis',rule:'Um selo por atendimento concluído.'}
 db.waSettings={tomorrowMode:'manual',tomorrowTime:'09:00',returnMode:'manual',returnTime:'10:00',overrides:{},...db.waSettings}
 db.studio.workDays??=[...week]
 return db
}
export const openDay=(studio,date)=>(studio.workDays??week).includes(new Date(date+'T12:00').getDay())
export const visible=(services,category='')=>services.filter(s=>s.visibleOnSite!==false&&(!category||s.category===category))
export function checkCatalog({services,studio:s}){
 const d=s.depositConfig
 if([d?.link,...services.map(x=>x.paymentUrl)].some(url=>url&&!paymentLink(url)))throw Error('Use um link público HTTPS do Mercado Pago ou InfinitePay.')
 if(d?.handle&&!/^[a-z0-9_-]{1,60}$/i.test(d.handle))throw Error('Confira sua InfiniteTag sem $.')
 if(d?.enabled){
  if(!s.pix&&!d.link&&!d.handle&&visible(services).some(x=>!x.paymentUrl))throw Error('Configure uma forma de pagamento para todos os serviços visíveis.')
  if(d.type==='fixed'?!(d.fixed>0):!(Number.isFinite(d.percent)&&d.percent>=1&&d.percent<=100))throw Error('Confira o valor do sinal.')
  if(s.pix)brCode({key:s.pix,name:d.receiver||s.name,city:d.city,cents:1})
 }
 if(s.loyaltyConfig?.enabled&&!s.loyaltyConfig.reward.trim())throw Error('Informe o prêmio de fidelidade.')
 if(s.openSlots?.length&&!s.openSlots.some(t=>t>=s.start&&t<s.end))throw Error('Revise os horários abertos para o novo expediente.')
 if(!visible(services).length)throw Error('Mantenha pelo menos um trabalho visível no link.')
 if(!s.workDays.length||!s.start||!s.end||s.start>=s.end||!s.name.trim())throw Error('Confira o estúdio, os dias e o expediente.')
 if(services.some(x=>!x.name.trim()||!Number.isInteger(x.duration)||x.duration<1||x.duration>1440||!Number.isInteger(x.interval)||x.interval<1||x.interval>180||!Number.isFinite(x.price)||x.price<0||x.price>999999))throw Error('Confira nome, preço, duração e retorno dos trabalhos.')
}
export function imageURL(key){
 if(/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(key)||/^https:\/\/[^"'<>\s]+$/i.test(key))return key
 return new URL('../assets/editorial/'+(photos.includes(key)?key:photos[1])+'.webp',import.meta.url).href
}
export function gallery(services,prices,category='',selected,preview=false){
 const list=visible(services,category), filters=[...new Set(visible(services).map(s=>s.category))]
 const tag=preview?'span':'button'
 const chips=filters.length<2?'':`<div class="work-tabs">${['',...filters].map(c=>`<${tag} type="button" aria-pressed="${category===c}" data-category="${esc(c)}">${esc(c||'Todos')}</${tag}>`).join('')}</div>`
 return chips+list.map(s=>`<${tag} type="button" class="work-card ${selected===s.id?'chosen':''}" aria-pressed="${selected===s.id}" data-work="${esc(s.id)}">
 <img src="${esc(imageURL(s.image))}" alt=""><span class="work-copy">${s.featured?'<em>Mais pedido</em>':''}<strong>${esc(s.name)}</strong><small>${esc(s.description)}</small><b>${esc(s.duration)} min${prices?' · '+money(s.price):''}</b></span></${tag}>`).join('')
}
export function handleFallback(){
 document.addEventListener('error',e=>{
  const el=e.target
  if(el.matches?.('.work-card img,.model-photo')){
   const fallback=imageURL(photos[1])
   if(el.src!==fallback)el.src=fallback
   else el.hidden=true
  }
 },true)
}
