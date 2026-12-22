import {deposit} from './pix-brcode.js'
import {normalize,openDay} from './catalog.js'
import {seed,prepareDemoCards} from './seed-data.js'
import {day,age} from './ui-utils.js'
export const key='lash.studio.v1'
export async function read(){
 const raw=localStorage.getItem(key)
 if(raw){
  const saved=JSON.parse(raw)
  const upgraded=prepareDemoCards(saved)
  normalize(saved)
  if(upgraded)localStorage.setItem(key,JSON.stringify(saved))
  return saved
 }
 const db=seed();localStorage.setItem(key,JSON.stringify(db));return db
}
// Serialized read-modify-write. Reject stale forms from other tabs.
export async function change(fn,revision){
 const task=async()=>{
  let data=await read()
  if(revision!==undefined && revision!==(data.rev||0))throw Error('Dados alterados em outra aba. Reabra o formulário.')
  fn(data);normalize(data);data.rev=(data.rev||0)+1
  try{localStorage.setItem(key,JSON.stringify(data))}catch{throw Error('Sem espaço no navegador. Reduza as fotos antes de salvar.')}
  return data
 }
 return navigator.locks?navigator.locks.request(key,task):task()
}
export const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
export const clock=m=>[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':')
export function conflict(db,date,time,duration){
 let start=minutes(time)
 return db.events.find(e=>e.date===date&&e.status!=='Faltou'&&minutes(e.time)<start+duration&&start<minutes(e.time)+e.service.duration)
}
export function slots(db,date,service){
 if(!openDay(db.studio,date)||service?.visibleOnSite===false||!service)return []
 let list=[]
 for(let m=minutes(db.studio.start);m+service.duration<=minutes(db.studio.end);m+=30){
 let t=clock(m)
 const {openSlots,pause}=db.studio
 if(openSlots?.length&&!openSlots.includes(t))continue
 if(pause?.enabled&&m<minutes(pause.end)&&m+service.duration>minutes(pause.start))continue
 if(new Date(date+'T'+t)>new Date()&&!conflict(db,date,t,service.duration))list.push(t)
 }
 return list
}
export function book(db,{client,name,phone,service,date,time},external=false){
 const s=db.services.find(x=>x.id===service)
 if(!s)throw Error('Atualize o catálogo e escolha o serviço.')
 const busy=conflict(db,date,time,s.duration)
 if(external&&!slots(db,date,s).includes(time))throw Error('Horário indisponível. Escolha outro.')
 if(busy)throw Error('Conflito com '+db.clients.find(c=>c.id===busy.client).name+' às '+busy.time+'. O atendimento termina às '+clock(minutes(busy.time)+busy.service.duration)+'.')
 if(minutes(time)+s.duration>1440)throw Error('O atendimento precisa terminar no mesmo dia.')
 if(!client){
 if(!name.trim())throw Error('Informe um nome.')
 client=db.clients.find(c=>c.phone===phone)?.id
 if(!client){client=crypto.randomUUID();db.clients.push({id:client,name:name.trim(),phone,maps:[]})}
 }
 db.events.push({id:crypto.randomUUID(),client,service:{id:s.id,name:s.name,duration:s.duration,price:s.price,interval:s.interval},date,time,created:day(),status:external&&deposit(db.studio,s).cents?'Aguardando Sinal':'Confirmado'})
}
export function finish(db,id,amount){
 const e=db.events.find(a=>a.id===id)
 if(!e||['Concluído','Faltou'].includes(e.status)||e.date>day()||!Number.isFinite(amount)||amount<0)throw Error('Confira a data, o status e o valor recebido.')
 db.ledger.push({date:e.date,name:db.clients.find(c=>c.id===e.client).name+' · '+e.service.name,amount,event:id})
 const program=db.studio.loyaltyConfig
 if(program?.enabled&&program.auto)stamp(db.clients.find(c=>c.id===e.client),program,1)
 e.status='Concluído'
}
export function radar(db){
 return db.clients.flatMap(c=>{
 let last=db.events.filter(a=>a.client===c.id&&a.status==='Concluído').sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))[0]
 if(!last||age(last.date)<last.service.interval)return []
 return [{...c,last,days:age(last.date)}]
 }).sort((a,b)=>b.days-a.days)
}

export function stampClient(db,id,action){
 const client=db.clients.find(c=>c.id===id)
 if(!client)throw Error('Cliente não encontrada. Abra os cartões novamente.')
 stamp(client,db.studio.loyaltyConfig,action)
}
export function stamp(client,program,action){
 if(!program?.enabled)throw Error('Ative o cartão fidelidade em Clientes.')
 const count=client.stamps||0
 if(action==='redeem'){
  if(count<program.goal)throw Error('Ainda faltam selos.')
  client.stamps=count-program.goal
  client.redemptions=[...(client.redemptions||[]),{date:day(),reward:program.reward,goal:program.goal}]
 }else if(action===1||action===-1)client.stamps=Math.max(0,count+action)
}
