import {needsOnboarding,openOnboarding} from './onboarding.js'
import {installButton} from './install-pwa.js'
import {openHours} from './studio-tools.js'
import {checkCatalog,enrich} from './catalog.js'
import {$,logo,esc,money,day,date,modal,field,phoneField,select,values,icon,toast,wa,copyBtn,loadArt} from './ui-utils.js'
import {key,read,change,radar,book,finish,minutes,clock} from './storage.js'
import {seed} from './seed-data.js'
import {clientView,clientActions} from './clients.js'
import {cashView,cashActions} from './finance.js'
import {library,materialActions} from './materials.js'
import {waView,waActions,modeLabel,queue,compose} from './whatsapp.js'
import {siteView,siteActions,siteLink} from './site-builder.js'
import {
 isSupabaseConfigured,
 getSavedAuthSession,
 saveAuthSession,
 clearAuthSession,
 parseAuthCallbackFromHash,
 sendMagicLink,
 fetchAuthUser,
 claimMyEntitlements,
 getMyEntitlements
} from './supabase-client.js'
const tabs=['Hoje','Agenda','Clientes','Caixa','Site','Fichas']
const tabIcons=[0,1,2,3,8,4]
const tab=()=>{
 if(location.hash==='#whatsapp')return 0
 if(location.hash==='#fidelidade')return tabs.indexOf('Clientes')
 return Math.max(0,tabs.findIndex(t=>'#'+t.toLowerCase()===location.hash))
}
const main=$('main')
let db=await read(),focus=day(),weekly=false,windowDays=0,todaySub=location.hash==='#whatsapp'?'wa':'resumo'
let authState={session:getSavedAuthSession(),user:null,entitlements:[],activePlan:null,loading:false}
const planLabel=code=>code==='pro'?'Plano Pro':code==='essential'?'Plano Essencial':'Conta conectada'
const computeActivePlan=list=>{
 const active=(Array.isArray(list)?list:[]).filter(e=>e.status==='active')
 if(active.some(e=>e.plan_code==='pro'))return 'pro'
 if(active.some(e=>e.plan_code==='essential'))return 'essential'
 return null
}
async function syncPurchaseAccess(sessionOverride=null,silent=true){
 const session=sessionOverride||authState.session
 if(!session?.access_token||!isSupabaseConfigured())return
 authState.loading=true
 try{
  const user=await fetchAuthUser(session.access_token)
  let list=[]
  try{
   const claimed=await claimMyEntitlements(session.access_token)
   if(Array.isArray(claimed?.entitlements))list=claimed.entitlements
   else list=await getMyEntitlements(session.access_token)
  }catch{
   list=await getMyEntitlements(session.access_token)
  }
  authState={session,user,entitlements:list,activePlan:computeActivePlan(list),loading:false}
  render()
  if(!silent){
   toast(authState.activePlan?`${planLabel(authState.activePlan)} liberado!`:'Conta conectada. Nenhuma compra ativa encontrada neste e-mail.')
  }
 }catch{
  clearAuthSession()
  authState={session:null,user:null,entitlements:[],activePlan:null,loading:false}
  render()
 }
}
const find=id=>db.clients.find(c=>c.id===id)
const onDate=d=>db.events.filter(e=>e.date===d).sort((a,b)=>a.time.localeCompare(b.time))
const price=(v,name='price',title='Preço (R$)')=>field(title,name,v,'number','min="0" step=".01" required')
const addBtn='<button data-do="newEvent" class="primary">＋ Novo agendamento</button>'
const zero='<button data-do="reset">Zerar e começar meu estúdio</button>'
const stats=list=>`<div class="three stats">${list.map(([k,v],i)=>`<div class="panel${i===(tab()===3?2:1)?' highlight':''}"><div class="row spread">${k}${icon((tab()===3?[6,7,3]:[1,3,2])[i])}</div><strong>${v}</strong></div>`).join('')}</div>`
const ctx={get showCards(){return location.hash==='#fidelidade'},get account(){return authState},get db(){return db},render,save,stats,price,find}
function render(){
 const {studio:s,demo}=db
 const authBtnLabel=authState.user
  ?(authState.activePlan?`${planLabel(authState.activePlan)} ativo`:'Minha conta')
  :'Entrar com minha compra'
 main.innerHTML=`<aside><a href="../">${logo}</a><nav>${tabs.map((t,i)=>`<a href="#${t.toLowerCase()}" class="${tab()===i?'selected':''}">${icon(tabIcons[i])}${i===4?'Meu Site':t}</a>`).join('')}</nav><small>${authState.activePlan?`${planLabel(authState.activePlan)} · ${esc(authState.user?.email||'')}`:demo&&isSupabaseConfigured()?'Modo demonstração · Nuvem pronta':'Prévia local'}<br>Use apenas dados fictícios na prévia.</small></aside>
 <div class="desk stack"><header class="row spread"><div class="row"><span class="avatar">${esc(s.pro[0]||s.name[0])}</span><b>${esc(s.name)}</b></div><div class="row">${installButton()}<button type="button" data-do="purchaseAccess" class="auth-btn${authState.activePlan?' active':''}">${esc(authBtnLabel)}</button><button data-do="config" aria-label="Configurações">${icon(5)}</button></div></header>
 ${needsOnboarding(db,authState)||demo?`<div class="banner row spread ${authState.activePlan?'warn':''}"><span>${authState.activePlan?`${planLabel(authState.activePlan)} liberado · Conclua o cadastro do seu estúdio`:'Modo demonstração aberto sem login · Use dados fictícios'}</span><button data-do="configureStudio">Configurar meu estúdio</button></div>`:'<small>Prévia neste navegador · Use apenas dados fictícios</small>'}
 ${[today,agenda,clientView,cashView,siteView,library][tab()](ctx)}</div>`
 loadArt()
}
async function save(fn,msg='Alterações salvas'){
 db=await change(fn,db.rev||0)
 $('dialog').close();render();toast(msg)
}
function contact(c,detail,msg){
 return `<div class="line row spread contact"><div><b>${esc(c.name)}</b><small>${esc(detail)}</small></div><div class="row">${wa(c.phone,msg)}${copyBtn(msg)}</div></div>`
}
function today(){
 const s=db.studio,t=day(),list=onDate(t).filter(e=>e.status!=='Faltou'),due=radar(db),next=onDate(day(1)).filter(e=>e.status!=='Faltou')
 const waList=queue(db),pendingWa=waList.filter(i=>!i.sent).length
 const subtabs=`<div class="subtabs" role="tablist" aria-label="Visões da aba Hoje">
 <button type="button" role="tab" aria-selected="${todaySub==='resumo'}" data-do="todaySub" data-id="resumo" class="${todaySub==='resumo'?'active':''}">Resumo do Dia</button>
 <button type="button" role="tab" aria-selected="${todaySub==='wa'}" data-do="todaySub" data-id="wa" class="${todaySub==='wa'?'active':''}">${icon(9)}Central WhatsApp${pendingWa?` <span class="badge">${pendingWa}</span>`:''}</button></div>`
 const header=`<div class="row spread"><div><div class="kicker">${date(t,{weekday:'long',day:'numeric',month:'long'})}</div><h1>Olá, ${esc(s.pro||s.name)}!</h1></div>${addBtn}</div>${subtabs}`
 if(todaySub==='wa')return header+waView(ctx)
 return `${header}
 ${stats([['Atendimentos hoje',list.length],['Receita prevista',money(list.reduce((n,e)=>n+e.service.price,0))],['Manutenções pendentes',due.length]])}
 <div class="columns"><section class="panel stack"><div class="row spread"><h2>Radar de manutenção</h2><a href="#whatsapp">Ajustar retorno →</a></div>${modeLabel(db.waSettings,'return')}<div class="row filters">${[0,15,20,25].map(n=>`<button data-do="filter" data-id="${n}" class="${windowDays===n?'active':''}">${n?n+' dias':'Todas'}</button>`).join('')}</div>
 ${due.filter(c=>!windowDays||c.last.service.interval===windowDays).map(c=>{
 const booked=db.events.find(e=>e.client===c.id&&e.date>=t&&!['Concluído','Faltou'].includes(e.status))
 const msg=compose(db,c.days>=30?'resgate':'manutencao',{client:c,event:{...c.last,date:'',time:''},days:c.days})||`Oi, ${c.name}! Aqui é do ${s.name}. Faz ${c.days} dias desde nossa sessão. Como estão seus cílios? Vamos combinar a manutenção?`
 return contact(c,`Há ${c.days} dias · ${c.last.service.name}${booked?' · Agendada '+date(booked.date):''}`,msg)
 }).join('')||'<p>Nenhum retorno pendente nesse intervalo.</p>'}</section>
 <div class="stack"><section class="panel stack"><div class="row spread"><h2>Agenda de hoje</h2><a href="#agenda">Ver dia →</a></div>${list.map(e=>`<div class="row line timing"><b class="time">${e.time}</b><div>${esc(find(e.client).name)}<small>${esc(e.service.name)}</small></div></div>`).join('')||'<p>Dia livre.</p>'}</section></div></div>
 <section class="panel stack"><div class="row spread"><div><h2>Confirmar amanhã</h2>${modeLabel(db.waSettings,'tomorrow')}</div><button type="button" data-do="todaySub" data-id="wa">Abrir Central WhatsApp →</button></div>${next.map(e=>{
 let c=find(e.client)
 const msg=compose(db,'lembrete',{client:c,event:e})||`Oi, ${c.name}! Podemos confirmar amanhã às ${e.time} no ${s.name}?`
 return contact(c,e.time+' · '+e.service.name,msg)
 }).join('')||'<p>Sem horários marcados para amanhã.</p>'}</section>`
}
function agenda(){
 let url=siteLink(db)
 let first=weekly?day(-((new Date(focus+'T12:00').getDay()+6)%7),focus):focus
 return `<div class="row spread"><h1>Agenda</h1><div class="row"><button data-do="openHours">Horários abertos</button>${addBtn}</div></div>
 <section class="panel stack"><div class="row spread"><div class="row calendar"><button data-do="prev" aria-label="Anterior">←</button><input aria-label="Data da agenda" type="date" id="focus" value="${focus}"><button data-do="next" aria-label="Próximo">→</button><button data-do="now">Hoje</button></div><div class="row"><button data-do="daily" class="${weekly?'':'active'}">Dia</button><button data-do="weekly" class="${weekly?'active':''}">Semana</button></div></div>
 ${Array.from({length:weekly?7:1},(_,i)=>day(i,first)).map(d=>`<h3>${date(d)}</h3>${onDate(d).map(e=>`<div class="line row spread event"><div class="row"><b class="time">${e.time} <small>até ${clock(minutes(e.time)+e.service.duration)}</small></b><div><b>${esc(find(e.client).name)}</b><small>${esc(e.service.name)} · ${money(e.service.price)}</small></div></div>
 <span class="pill s${e.status[0]}${e.status[3]}">${e.status}</span>
 <div class="row">${['Concluído','Faltou'].includes(e.status)?'':`${e.status==='Aguardando Sinal'?`<button data-do="confirm" data-id="${e.id}">Confirmar</button>`:''}<button data-do="miss" data-id="${e.id}">Faltou</button>${d<=day()?`<button data-do="complete" data-id="${e.id}" class="dark">Concluir</button>`:''}`}</div></div>`).join('')||'<small>Sem atendimentos</small>'}`).join('')}</section>
 <section class="panel stack"><div class="row spread"><h2>Seu link na bio</h2><a href="#site">Personalizar meu site →</a></div><p>${esc(url)} · Teste no mesmo navegador. Não há sincronização entre dispositivos.</p><div class="row">${copyBtn(url,'Copiar link')}<a class="btn primary" href="${esc(url)}" target="_blank" rel="noreferrer">Abrir como cliente ↗</a></div></section>`
}
function newEvent(){
 let el=modal('Novo agendamento',`<form class="stack" data-form="event">${select('Cliente','client',[...db.clients.map(c=>[c.id,c.name+' · '+c.phone]),['','＋ Cadastrar agora']])}
 <fieldset class="two">${field('Nome','name','','text','required')}${phoneField()}</fieldset>
 ${select('Serviço','service',db.services.map(s=>[s.id,s.name]))}<p id="details"></p>
 <div class="two">${field('Data','date',tab()===0?day():focus,'date','required')}${field('Início','time','09:00','time','required')}</div>
 <button class="primary">Agendar</button></form>`)
 const update=()=>{
 const fs=$('fieldset',el);fs.hidden=fs.disabled=!!$('[name=client]',el).value
 let s=db.services.find(s=>s.id===$('[name=service]',el).value)
 $('#details').textContent=s.duration+' min · '+money(s.price)+' · Retorno em '+s.interval+' dias'
 }
 $('form',el).onchange=update;update()
}
function serviceRow(s={id:crypto.randomUUID(),duration:90,price:0,interval:20}){
 return `<fieldset data-service="${s.id}" class="two">${field('Serviço','service',s.name,'text','required')}${field('Duração (min)','duration',s.duration,'number','min="1" max="1440" required')}${price(s.price)}${field('Retorno (dias)','interval',s.interval,'number','min="1" max="180" required')}<button type="button" data-do="removeService">Remover serviço</button></fieldset>`
}
function configureStudio(){
 const revision=db.rev||0
 openOnboarding(db,async result=>{
  db=await change(d=>Object.assign(d,result),revision)
  todaySub='resumo'
  render()
 })
}
function config(){
 const s=db.studio
 modal('Configurações',`<button type="button" data-do="configureStudio">Assistente inicial do estúdio</button><hr><form class="stack" data-form="settings"><div class="two">${field('Estúdio','name',s.name,'text','required maxlength="40"')}${field('Profissional','pro',s.pro)}${phoneField(s.phone,false)}${field('Instagram','insta',s.insta)}${field('Endereço curto','address',s.address)}${field('Chave Pix · apenas fictícia','pix',s.pix)}${field('Abertura','start',s.start,'time','required')}${field('Fechamento','end',s.end,'time','required')}</div><h3>Serviços</h3><div id="services" class="stack">${db.services.map(serviceRow).join('')}</div><button type="button" data-do="addService">＋ Serviço</button><button class="primary">Salvar configurações</button></form><hr><div class="row">${zero}<button data-do="restore">Restaurar dados de demonstração</button></div>`)
}
function reset(demo){
 modal(demo?'Restaurar demo':'Começar meu estúdio',`<p>Esta ação substitui todos os dados locais, inclusive fichas, fotos e caixa. Não será possível desfazer.</p><br><button data-do="replace" data-id="${+demo}" class="primary">Confirmar substituição</button>`)
}
function purchaseAccess(){
 if(authState.user){
  const activeItems=authState.entitlements.filter(e=>e.status==='active')
  const planText=authState.activePlan
   ?`<p class="pill">${esc(planLabel(authState.activePlan))} ativo</p><p>Seu acesso está vinculado ao e-mail <b>${esc(authState.user.email)}</b>.</p>`
   :`<p>Você entrou como <b>${esc(authState.user.email)}</b>, mas ainda não há pedido aprovado vinculado a este e-mail. Você pode continuar testando o Modo Demonstração normalmente.</p>`
  modal('Minha compra · Lessa Lash',`<div class="stack">${planText}${activeItems.length?`<div class="line"><small>Licenças ativas: ${activeItems.map(i=>planLabel(i.plan_code)).join(', ')}</small></div>`:''}<div class="row"><button type="button" data-do="refreshAccess" class="primary">Verificar compras agora</button><button type="button" data-do="signOutPurchase">Sair da conta</button></div></div>`)
  return
 }
 modal('Entrar com minha compra',`<form class="stack" data-form="magicLink"><p>Informe o mesmo e-mail usado na compra da Lessa Lash. Enviaremos um link mágico de acesso sem senha. Ao entrar pelo link do e-mail com a compra ativa, você poderá preencher o cadastro do seu estúdio.</p>${field('E-mail da compra','email','','email','required placeholder="voce@exemplo.com"')}<button class="primary">Enviar link de acesso</button><button type="button" data-do="configureStudio">Preencher cadastro do estúdio agora</button></form>`)
}
const actions={
 openHours:()=>openHours(db.studio,v=>save(d=>Object.assign(d.studio,v))),
 newEvent,config,purchaseAccess,configureStudio,
 refreshAccess:async()=>{await syncPurchaseAccess(null,false);$('dialog').close();if(needsOnboarding(db,authState))configureStudio()},
 signOutPurchase:()=>{clearAuthSession();authState={session:null,user:null,entitlements:[],activePlan:null,loading:false};$('dialog').close();render();toast('Sessão encerrada. Modo demonstração ativo.')},
 filter:id=>{windowDays=+id;render()},
 todaySub:id=>{todaySub=id;render()},
 daily:()=>{weekly=false;render()},weekly:()=>{weekly=true;render()},
 prev:()=>{focus=day(weekly?-7:-1,focus);render()},next:()=>{focus=day(weekly?7:1,focus);render()},now:()=>{focus=day();render()},
 confirm:id=>save(d=>d.events.find(e=>e.id===id).status='Confirmado'),
 miss:id=>modal('Registrar falta?',`<button data-do="missed" data-id="${id}">Marcar como faltou</button>`),
 missed:id=>save(d=>d.events.find(e=>e.id===id).status='Faltou'),
 complete:id=>modal('Concluir atendimento',`<form class="stack" data-form="finish" data-id="${id}">${price(db.events.find(e=>e.id===id).service.price,'amount','Valor recebido (R$)')}<button class="primary">Lançar no caixa</button></form>`),
 addService:()=>$('#services').insertAdjacentHTML('beforeend',serviceRow()),
 removeService:(_,b)=>{if($('#services').children.length>1)b.closest('fieldset').remove();else toast('Mantenha um serviço.',true)},
 reset:()=>reset(false),restore:()=>reset(true),replace:id=>{focus=day();windowDays=0;todaySub='resumo';return save(d=>Object.assign(d,seed(!!+id),{site:null,publication:null,onboardingCompleted:false,onboardingCompletedAt:null}))},
 ...clientActions(ctx),...cashActions(ctx),...waActions(ctx),...siteActions(ctx),...materialActions(ctx)
}
const forms={
 magicLink:async v=>{
  await sendMagicLink(v.email,location.origin+location.pathname)
  $('dialog').close()
  toast('Link mágico enviado! Confira seu e-mail para liberar o acesso.')
 },
 event:async v=>{await save(d=>book(d,v),'Agendamento salvo');focus=v.date;if(tab()!==1)location.hash='agenda';else render()},
 finish:(v,f)=>save(d=>finish(d,f.dataset.id,+v.amount),'Recebimento lançado'),
 settings:v=>save(d=>{
 if(v.start>=v.end||!v.name.trim())throw Error('Confira o nome e o expediente.')
 for(const k in d.studio)if(typeof v[k]==="string")d.studio[k]=v[k].trim()
 d.services=[...document.querySelectorAll('[data-service]')].map(el=>{
 let vals=[...el.querySelectorAll('input,select')].map(i=>i.value)
 if(!vals[0].trim())throw Error('Preencha o nome do serviço.')
 return enrich({...d.services.find(x=>x.id===el.dataset.service),id:el.dataset.service,name:vals[0],duration:+vals[1],price:+vals[2],interval:+vals[3]})
 })
 checkCatalog(d)
 })
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-do]')
 if(b)try{await actions[b.dataset.do](b.dataset.id,b)}catch(err){toast(err.message,true)}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,key=f.dataset.form
 if(!key)return
 try{await (forms[key]||actions[key])(values(f),f)}catch(err){toast(err.message,true)}
})
document.addEventListener('change',e=>{if(e.target.id==='focus'&&e.target.value){focus=e.target.value;render()}})
window.onhashchange=()=>{if(location.hash==='#whatsapp')todaySub='wa';else if(location.hash==='#hoje')todaySub='resumo';$('dialog').close();render();scrollTo(0,0)}
window.onstorage=async e=>{if(e.key===key&&!$('dialog').open){db=await read();render()}}
$('dialog').onclose=async()=>{const fresh=await read();if(fresh.rev!==db.rev){db=fresh;render()}}
render()
;(async()=>{
 const callbackSession=parseAuthCallbackFromHash(location.hash)
 if(callbackSession){
  saveAuthSession(callbackSession)
  authState.session=callbackSession
  history.replaceState(null,'',location.pathname+location.search+'#hoje')
  await syncPurchaseAccess(callbackSession,false)
 }else if(authState.session){
  await syncPurchaseAccess(authState.session,true)
 }
 const url=new URL(location.href)
 const login=url.searchParams.get('entrar')==='1'
 const setup=url.searchParams.get('configurar')==='1'
 if(login||setup){
  url.searchParams.delete('entrar')
  url.searchParams.delete('configurar')
  history.replaceState(history.state,'',url)
 }
 if(login&&!authState.user){
  purchaseAccess()
 }else if(setup||needsOnboarding(db,authState))configureStudio()
})()
if('serviceWorker' in navigator){
 async function install(){
  // Uma falha transitória no primeiro carregamento não deve impedir a instalação.
  for(let attempt=0;attempt<2;attempt++){
   try{
    const registration=await navigator.serviceWorker.register('../sw.js')
    if(registration.active)return
    const worker=registration.installing||registration.waiting
    if(worker&&worker.state!=='redundant'){
     await new Promise(resolve=>{
      const check=()=>{if(['redundant','activated','installed'].includes(worker.state))resolve()}
      worker.addEventListener('statechange',check)
      check()
     })
     if(worker.state!=='redundant')return
    }
   }catch{/* Nova tentativa após o carregamento inicial. */}
   if(!attempt)await new Promise(resolve=>setTimeout(resolve,800))
  }
  toast('Modo offline indisponível',true)
 }
 if(document.readyState==='complete')install()
 else window.addEventListener('load',install,{once:true})
}
