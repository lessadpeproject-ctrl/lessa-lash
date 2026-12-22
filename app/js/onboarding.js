import {models,week,enrich} from './catalog.js'
import {seed} from './seed-data.js'
import {esc,field,modal,slugify,digits,copyBtn,toast} from './ui-utils.js'
import {resize} from './signature-pad.js'
import {siteLink} from './site-builder.js'
import {installButton} from './install-pwa.js'
import {brCode} from './pix-brcode.js'

export const needsOnboarding=(db,authState)=>Boolean(authState?.activePlan)&&!db?.onboardingCompleted
const clean=value=>String(value??'').trim()
function identity(input){
 const name=clean(input.name),pro=clean(input.pro),phone=digits(clean(input.phone))
 if(name.length<2)throw Error('Informe o nome do estúdio com pelo menos 2 caracteres.')
 if(pro.length<2)throw Error('Informe o nome da profissional com pelo menos 2 caracteres.')
 if(!/^(?:55)?[1-9]\d{9,10}$/.test(phone))throw Error('Confira o WhatsApp com DDD, incluindo 10 ou 11 dígitos.')
 const slug=slugify(clean(input.slug)||name)
 if(slug.length<2)throw Error('Use pelo menos duas letras ou números no link.')
 return {name,pro,phone,slug}
}

// A demo também pode conter registros criados pela profissional.
function removeExamples(db){
 const sample=seed()
 const events=db.events.filter(e=>!sample.events.some(x=>x.id===e.id))
 const clients=db.clients.filter(c=>events.some(e=>e.client===c.id)||!sample.clients.some(x=>x.id===c.id&&x.phone===c.phone&&x.name===c.name))
 const stock=db.stock.filter(s=>!sample.stock.some(x=>!s.kind&&x.name===s.name&&x.qty===s.qty&&x.min===s.min))
 const ledger=db.ledger.filter(l=>l.category||l.method||!sample.ledger.some(x=>x.name===l.name&&x.amount===l.amount))
 return {events,clients,stock,ledger,waLog:[],waSettings:sample.waSettings}
}
function schedule(input,s){
 const start=input.start??s.start,end=input.end??s.end
 const valid=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
 if(!valid(start)||!valid(end)||start>=end)throw Error('O fechamento precisa ser depois da abertura.')
 const workDays=[...new Set((input.workDays??s.workDays??week).map(Number))]
 if(!workDays.length||workDays.some(d=>!week.includes(d)))throw Error('Escolha pelo menos um dia de atendimento.')
 const pause=typeof input.pause==='boolean'?{enabled:input.pause,start:'12:00',end:'13:30'}:{...s.pause,...input.pause}
 if(pause.enabled&&(!valid(pause.start)||!valid(pause.end)||pause.start>=pause.end||pause.start<=start&&pause.end>=end))throw Error('Confira a pausa e o horário de atendimento.')
 const pix=clean(input.pix??s.pix),city=clean(input.city??s.city)
 const d={type:'percent',percent:50,enabled:false,...s.depositConfig,...input.depositConfig}
 d.percent=Number(d.percent)
 if(d.enabled&&d.type!=='fixed'&&!(d.percent>=1&&d.percent<=100))throw Error('Escolha uma porcentagem de 1 a 100.')
 d.receiver=d.receiver||clean(input.name)
 d.city=city||d.city||''
 if(d.enabled&&pix){
  if(!d.city)throw Error('Preencha a cidade no passo 1 para gerar o QR Code Pix.')
  brCode({key:pix,name:d.receiver,city:d.city,cents:1})
 }
 return {start,end,workDays,pause,pix,city,depositConfig:d}
}
export function applyOnboarding(db,input){
 const {name,pro,phone,slug}=identity(input)
 const s=db.demo?seed(false).studio:db.studio
 const studio={...s,name,pro,phone,insta:clean(input.insta??s.insta),address:clean(input.address??s.address),...schedule(input,s)}
 if(studio.start!==s.start||studio.end!==s.end)studio.openSlots=[]
 const site={...db.site,slug}
 if(input.avatar)site.avatar=input.avatar
 const services=(input.services??db.services).map((item,i)=>{
  const price=Number(item.price)
  if(!clean(item.name)||!clean(item.price)||!Number.isFinite(price)||price<0||price>999999)throw Error('Confira os nomes e preços dos serviços.')
  return enrich({...item,id:String(item.id??'modelo-'+i),price:Math.round(price*100)/100})
 })
 if(!services.some(s=>s.visibleOnSite!==false))throw Error('Selecione pelo menos um serviço visível.')
 return {...db,...(db.demo&&input.clearDemo!==false?removeExamples(db):{}),studio,site,services,
  demo:false,onboardingCompleted:true,onboardingCompletedAt:new Date().toISOString()}
}

const toggle=(key,label,on)=>`<label class="switch"><input name="${key}" type="checkbox" role="switch" ${on?'checked':''}><span></span>${label}</label>`
const titles=['Seu estúdio e você','Horários e sinal','Seus serviços']
const starters=[1,0,10,4,3,15,13]
function choices(db){
 const saved=db.demo?[]:db.services
 return [...saved,...starters.filter(i=>!saved.some(x=>x.name===models[i].name||x.id==='modelo-'+i)).map(i=>({...models[i],id:'modelo-'+i}))]
}
function first(s,site){
 return `<div class="two">
 ${field('Nome do estúdio *','name',s.name,'text','required autocomplete="organization" placeholder="Ex. Studio Bela Lash"')}
 ${field('Seu nome / profissional *','pro',s.pro,'text','required autocomplete="name" placeholder="Ex. Camila Souza"')}
 ${field('WhatsApp com DDD *','phone',s.phone,'tel','required autocomplete="tel" maxlength="20" placeholder="(11) 90000-0000"')}
 ${field('Instagram','insta',s.insta,'text','placeholder="@seuestudio"')}
 ${field('Endereço curto','address',s.address,'text','placeholder="Rua, número e bairro"')}
 ${field('Cidade','city',s.city,'text','autocomplete="address-level2"')}
 </div>
 <div class="setup-photo"><img alt="Perfil" src="${esc(site.avatar||'../assets/icons/mark.svg')}"><label>Foto de perfil ou logo · opcional<input type="file" accept="image/*" name="photo"></label></div>
 <label>Seu link na bio · editável<input name="slug" value="${esc(site.slug)}" maxlength="40" placeholder="nome-do-estudio" autocapitalize="none" spellcheck="false"><small data-link></small></label>
 <small>* Campos obrigatórios. Prévia neste navegador. Use dados fictícios para testar.</small>`
}
function second(s){
 const d=s.depositConfig||{enabled:!!s.pix}
 return `<b>Dias de atendimento</b><div class="setup-days">${week.map((day,i)=>`<label class="chip"><input type="checkbox" name="days" value="${day}" ${s.workDays.includes(day)?'checked':''}><span>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i]}</span></label>`).join('')}</div>
 <div class="setup-hours">${field('Abertura','start',s.start,'time','required')}${field('Fechamento','end',s.end,'time','required')}</div>
 ${toggle('pause',`Pausa de almoço · ${s.pause.start} às ${s.pause.end}`,s.pause.enabled)}
 <div class="setup-pay">${toggle('enabled','Cobrar sinal antes do atendimento',d.enabled)}
 <div data-pay class="stack">
 ${d.type==='fixed'?toggle('fixed','Manter o valor fixo de R$ '+Number(d.fixed).toFixed(2).replace('.',','),true):''}
 <div data-rate><div class="setup-rates">${[20,30,40,50,100].map(p=>`<button type="button" data-rate-value="${p}">${p}%</button>`).join('')}</div>
 ${field('Porcentagem do sinal · 1 a 100%','percent',d.percent??50,'number','min="1" max="100" step="any" required inputmode="decimal"')}</div>
 <label>Chave Pix · opcional<input name="pix" maxlength="77" value="${esc(s.pix)}" autocomplete="off"></label>
 <small>Use uma chave fictícia na prévia. Ela fica salva no navegador e pode aparecer no pagamento e nos links das fichas. Para o QR Code, informe a cidade no passo 1. Sem Pix, configure links de pagamento em Meu Site.</small>
 </div><small data-off>Sem sinal, a cliente paga no estúdio.</small></div>`
}
function third(db,items){
 return `<small>Marque pelo menos um serviço e ajuste os preços em reais. Você pode editar tudo depois em Meu Site.</small>
 <div class="setup-list">${items.map((item,i)=>`<div><label><input type="checkbox" name="service" value="${i}" ${(db.demo?i<3:i<db.services.length)?'checked':''}>${esc(item.name)}${item.visibleOnSite===false?' (oculto)':''}</label>
 <label>R$ <input name="price${i}" aria-label="Preço de ${esc(item.name)}" type="number" min="0" max="999999" step=".01" inputmode="decimal" required value="${esc(item.price)}"></label></div>`).join('')}</div>
 ${db.demo?toggle('clearDemo','Limpar dados de exemplo (Studio Aurora) e começar meu estúdio zerado',true):'<small>Seus atendimentos, clientes, caixa e estoque serão mantidos.</small>'}`
}

export function openOnboarding(db,commit){
 const s=db.demo?{...seed(false).studio,name:'',workDays:[1,2,3,4,5,6]}:db.studio
 const site=db.demo?{}:db.site||{},items=choices(db)
 const el=modal('Configure seu estúdio',`<form id="setup" class="stack">
 <div><div class="kicker" aria-live="polite"></div><progress max="3" aria-label="Progresso do cadastro"></progress></div>
 <h3 tabindex="-1"></h3>
 ${[first(s,site),second(s),third(db,items)].map(body=>`<fieldset class="stack" disabled hidden>${body}</fieldset>`).join('')}
 <div class="row spread setup-nav"><button type="button" data-close>Preencher depois</button><button type="button" data-back>Voltar</button><button class="primary" type="submit">Continuar →</button></div>
 </form>`)
 const form=el.querySelector('form'),get=q=>form.querySelector(q),f=form.elements
 let step=0,custom=!!site.slug,avatar=site.avatar,busy=false
 const submit=get('[type=submit]')
 function refresh(){
  if(!custom)f.slug.value=slugify(f.name.value)
  get('[data-link]').textContent='/agendar/?estudio='+(slugify(f.slug.value||f.name.value)||'…')
  get('[data-pay]').hidden=!f.enabled.checked
  get('[data-off]').hidden=f.enabled.checked
  get('[data-rate]').hidden=!!f.fixed?.checked
  f.percent.disabled=!f.enabled.checked||!!f.fixed?.checked
  for(const b of form.querySelectorAll('[data-rate-value]'))b.setAttribute('aria-pressed',Number(b.dataset.rateValue)===Number(f.percent.value))
  for(const box of form.querySelectorAll('[name=service]'))f['price'+box.value].disabled=!box.checked
 }
 function show(index){
  step=index
  ;[...form.querySelectorAll('fieldset')].forEach((group,i)=>group.disabled=group.hidden=i!==step)
  get('.kicker').textContent='Passo '+(step+1)+' de 3'
  get('progress').value=step+1
  get('h3').textContent=titles[step]
  get('[data-back]').hidden=!step
  submit.textContent=step===2?'Concluir cadastro':'Continuar →'
  el.querySelector('.alert').textContent=''
  refresh()
  get('h3').focus({preventScroll:true})
  el.scrollTop=0
 }
 form.oninput=e=>{
  if(e.target===f.slug)custom=!!f.slug.value
  refresh()
 }
 get('[data-back]').onclick=()=>show(step-1)
 for(const b of form.querySelectorAll('[data-rate-value]'))b.onclick=()=>{f.percent.value=b.dataset.rateValue;refresh()}
 f.photo.onchange=async()=>{
  const file=f.photo.files[0]
  if(!file)return
  submit.disabled=f.photo.disabled=true
  try{avatar=await resize(file,320);get('img').src=avatar}
  catch{f.photo.value='';toast('Escolha outra imagem para o perfil.',true)}
  finally{submit.disabled=f.photo.disabled=false}
 }
 const selected=name=>[...form.querySelectorAll('[name="'+name+'"]:checked')].map(el=>Number(el.value))
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||submit.disabled)return
  try{
   const input=Object.fromEntries(['name','pro','phone','insta','address','city','slug','start','end','pix'].map(k=>[k,f[k].value]))
   identity(input)
   if(step===0)return show(1)
   input.workDays=selected('days')
   input.pause={...s.pause,enabled:f.pause.checked}
   input.depositConfig={enabled:f.enabled.checked,type:f.fixed?.checked?'fixed':'percent',percent:f.percent.value||50}
   schedule(input,s)
   if(step===1)return show(2)
   input.avatar=avatar
   input.clearDemo=!!f.clearDemo?.checked
   input.services=selected('service').map(i=>({...items[i],price:f['price'+i].value}))
   busy=submit.disabled=true
   const result=applyOnboarding(db,input)
   await commit(result)
   success(result)
  }catch(err){toast(err.message,true)}
  finally{busy=submit.disabled=false}
 }
 show(0)
}

function success(db){
 const link=siteLink(db)
 const el=modal('Seu estúdio está pronto!',`<div class="stack setup-done">
 <div class="setup-pay"><div class="kicker">Cadastro concluído</div><h3>${esc(db.studio.name)}</h3><p>${esc(db.studio.pro)}</p></div>
 <div><b>Link na bio · prévia local</b><a href="${esc(link)}" target="_blank" rel="noreferrer">${esc(link)}</a>
 <small>O cadastro fica neste navegador. Para compartilhar com suas clientes, publique o catálogo em Meu Site e copie o link publicado.</small></div>
 <div class="row">${copyBtn(link,'Copiar link')}${installButton()}</div>
 <a class="btn" href="#site">Personalizar fotos e links de sinal</a>
 <a class="btn primary" href="#hoje">Entrar no meu painel</a></div>`)
 const install=el.querySelector('[data-install]')
 if(!install.disabled)install.textContent='Instalar na tela inicial'
 for(const a of el.querySelectorAll('a[href^="#"]'))a.onclick=()=>el.close()
}
