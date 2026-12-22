import {paymentPanel} from './studio-tools.js'
import {deposit} from './pix-brcode.js'
import {visible,openDay,gallery,handleFallback} from './catalog.js'
handleFallback()
import {$,esc,date,money,day,check,field,phoneField,values,toast,copyBtn,wa} from './ui-utils.js'
import {read,key,slots,change,book} from './storage.js'
import {siteOf,siteStyle,siteTop,findStudio} from './site-builder.js'
import {compose} from './whatsapp.js'
import {getPublicStudioBooking,createPublicBooking} from './supabase-client.js'

const slugParam=new URLSearchParams(location.search).get('estudio')||''
let db=await read(),remoteMode=false
const publicLink=new URLSearchParams(location.search).has("online")
if(slugParam&&(publicLink||!findStudio(db,slugParam))){
 try{
  const remote=await getPublicStudioBooking(slugParam)
  if(remote&&remote.studio&&Array.isArray(remote.services)&&remote.services.length){
   remoteMode=true
   db={
    studio:{...remote.studio,pix:remote.studio.hasPix?'configurado':''},
    site:{...(remote.site||{}),slug:remote.studio.slug},
    services:remote.services.map(s=>({...s,price:s.price??0})),
    events:(remote.busySlots||[]).map(b=>({date:b.date,time:b.time,status:'Confirmado',service:{duration:b.duration}})),
    waTemplates:{},clients:[]
   }
  }
 }catch{/* Fallback silencioso para o modo local quando offline ou sem estúdio remoto */}
}
let category='',service=visible(db.services)[0],when=day(),time='',done=false
const days=()=>Array.from({length:14},(_,i)=>day(i)).filter(d=>openDay(db.studio,d))
const active=b=>b?'chosen':''
const main=$('main')

function applyTheme(site){
 document.body.style.cssText=siteStyle(site)
 document.title=(db.studio.name||'Agendamento')+' · Agendamento'
}

function render(){
 const site=siteOf(db)
 applyTheme(site)
 if(slugParam&&!remoteMode&&(publicLink||!findStudio(db,slugParam))){
  main.innerHTML=`<div class="site"><section class="panel stack s-confirm"><h1>Estúdio indisponível</h1><p>Confira sua conexão e o endereço do link com o estúdio.</p></section></div>`
  return
 }
 main.innerHTML=`<div class="site">${siteTop(db,site)}
 <section class="s-book" id="reservar">
 <h2><span>01</span>Escolha o serviço</h2><div class="stack" id="catalog"></div>
 <h2><span>02</span>Dia e horário</h2><div class="dates">${days().map(d=>`<button type="button" data-day="${d}"><small>${date(d,{weekday:'short'})}</small>${date(d,{day:'2-digit',month:'2-digit'})}</button>`).join('')}</div>
 <b id="chosenDay"></b><div id="slots"></div>
 <form class="panel stack"><h2><span>03</span>Seus dados</h2><small>${remoteMode?'Agendamento online vinculado ao estúdio. Sem cobrança automática.':'Use dados fictícios. A reserva fica neste navegador, sem pagamento.'}</small>${field('Nome','name','','text','required')}${phoneField()}<b id="summary"></b><button class="primary" disabled>Confirmar agendamento</button></form>
 </section></div>`
 update()
 const current=$('[data-day].chosen')
 if(current)current.parentElement.scrollLeft=current.offsetLeft-current.parentElement.offsetLeft
}

function update(){
 const site=siteOf(db),showPrice=!!site.blocks.prices
 $('#catalog').innerHTML=gallery(db.services,showPrice,category,service.id)
 document.querySelectorAll('[data-day]').forEach(b=>b.className=active(b.dataset.day===when))
 $('#chosenDay').textContent=date(when,{weekday:'long',day:'numeric',month:'long'})
 document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('chosen')))
 const free=slots(db,when,service)
 $('#slots').innerHTML=free.map(t=>`<button type="button" class="${active(t===time)}" aria-pressed="${t===time}" data-time="${t}">${t}</button>`).join('')||'<p>Sem horários livres. Escolha outro dia.</p>'
 $('form .primary').disabled=!time
 $('#summary').textContent=time?service.name+' · '+date(when)+' às '+time+(showPrice?' · '+money(service.price):'')+(deposit(db.studio,service).cents?' · Sinal '+money(deposit(db.studio,service).amount):''):'Selecione um horário livre.'
}

main.onclick=e=>{
 const b=e.target.closest('button');if(!b||done)return
 const d=b.dataset
 if('category' in d){category=d.category; service=visible(db.services,category)[0];time=''}
 else if(d.work){service=visible(db.services,category).find(s=>s.id===d.work);time=''}
 else if(d.day){when=d.day;time=''}
 else if(d.time)time=d.time;else return
 update()
}

main.onsubmit=async e=>{
 e.preventDefault()
 if(!time)return toast('Escolha um horário.',true)
 const {name,phone}=values(e.target)
 try{
  if(remoteMode){
   const booked=await createPublicBooking({slug:slugParam,serviceId:service.id,date:when,time,name,phone})
   done=true
   const site=siteOf(db)
   applyTheme(site)
   const msg=`Oi! Sou ${name}. Agendei ${booked.serviceName} para ${date(when)} às ${time} no ${booked.studioName}. Podemos confirmar?`
   const retry='./?estudio='+encodeURIComponent(site.slug)+'&online=1'
   const bookedStudio={...db.studio,pix:booked.pixKey||''},bookedService={...service,price:booked.price??service.price}
   const hasDeposit=deposit(bookedStudio,bookedService).cents>0
   main.innerHTML=`<div class="site"><section class="panel stack s-confirm">${check}<h1>${hasDeposit?'Aguardando sinal':'Agendamento confirmado'}</h1><p>${esc(booked.serviceName)} · ${date(when)} às ${time}${site.blocks.prices&&booked.price!=null?' · '+money(booked.price):''}</p><p>Reserva registrada no estúdio.</p>${paymentPanel(bookedStudio,bookedService,booked.id||'')}${wa(booked.studioPhone,msg,'Enviar confirmação por WhatsApp')||copyBtn(msg,'Copiar confirmação')}<a href="${retry}">Agendar outro horário</a></section></div>`
   scrollTo(0,0)
   return
  }
  const old=db
  db=await change(d=>{
   if(JSON.stringify(d.services)!==JSON.stringify(old.services)||JSON.stringify(d.studio)!==JSON.stringify(old.studio))throw Error('O catálogo mudou. Confira e escolha de novo.')
   book(d,{name,phone,service:service.id,date:when,time},true)
  })
  done=true
  const s=db.studio,site=siteOf(db)
  applyTheme(site)
  const msg=compose(db,'confirmacao',{client:{name},event:{date:when,time,service}})||`Oi! Sou ${name}. Agendei ${service.name} para ${date(when)} às ${time}. Podemos confirmar?`
  const retry='./?estudio='+encodeURIComponent(site.slug)
  main.innerHTML=`<div class="site"><section class="panel stack s-confirm">${check}<h1>${deposit(s,service).cents?'Aguardando sinal':'Agendamento confirmado'}</h1><p>${esc(service.name)} · ${date(when)} às ${time}${site.blocks.prices?' · '+money(service.price):''}</p><p>Simulação salva neste navegador. Não envie dinheiro.</p>${paymentPanel(s,service,db.events.at(-1).id)}${wa(s.phone,msg,'Enviar confirmação por WhatsApp')||copyBtn(msg,'Copiar confirmação')}<a href="${retry}">Agendar outro horário</a></section></div>`
  scrollTo(0,0)
 }catch(err){await refresh();toast(err.message,true)}
}

async function refresh(){
 if(done)return
 if(remoteMode||publicLink){time='';update();return}
 db=await read();category='';service=visible(db.services).find(s=>s.id===service.id)||visible(db.services)[0];time='';when=days().includes(when)?when:days()[0];render()
}
window.onstorage=e=>{if(!remoteMode&&e.key===key)refresh()}
if(!slots(db,when,service).length)when=days().find(d=>slots(db,d,service).length)||days()[0]||when
render()
