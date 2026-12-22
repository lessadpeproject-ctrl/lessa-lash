import {esc,copyBtn,wa,digits} from './ui-utils.js'
import {siteOf} from './site-builder.js'
export function loyaltyLink(db,c,base=globalThis.location?.href||'http://localhost/app/'){
 const p=db.studio.loyaltyConfig
 if(!p?.enabled||!c)return ''
 const url=new URL('../fidelidade/',base),site=siteOf(db)
 if(/^[a-f0-9]{64}$/.test(c.cardToken||'')){
  url.hash='card='+c.cardToken
 }else{
  const card=[db.studio.name.slice(0,60),c.name.trim().split(/\s+/)[0].slice(0,30),c.stamps||0,p.goal,p.reward.slice(0,60),site.theme,site.accent,site.slug,p.rule?.slice(0,60)||'',c.cardRef||'']
  const data=new TextEncoder().encode(JSON.stringify(card))
  url.search='v=1'
  url.hash=btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 return url.href
}
export function localCard(hash){
 if(hash)return decodeCard(hash)
 return checkCard({
  studio:'Studio Aurora',name:'Marina Reis',count:4,goal:6,
  reward:'Design de Sobrancelhas grátis',rule:'Um selo por atendimento concluído.',
  theme:'porcelana',accent:'#9F5647',slug:'studio-aurora',ref:'DEMO'
 })
}
export function decodeCard(hash){
 if(!hash||hash.length>2400)throw Error('Link inválido.')
 const bytes=Uint8Array.from(atob(hash.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0))
 const [studio,name,count,goal,reward,theme,accent,slug,rule,ref]=JSON.parse(new TextDecoder().decode(bytes))
 return checkCard({studio,name,count,goal,reward,theme,accent,slug,rule,ref})
}
export function checkCard(card){
 if(!card||![5,6,8,10].includes(card.goal)||!Number.isSafeInteger(card.count)||card.count<0||
 !/^[a-z0-9-]{1,40}$/.test(card.slug)||![card.studio,card.name,card.reward,card.rule].every(v=>typeof v==='string'&&v.length<=100))throw Error('Confira o link com o estúdio.')
 return card
}
export function stamps(n,goal){
 return `<div class="stamps" data-goal="${goal}" style="--cols:${goal===6?3:goal===8?4:5}">${Array.from({length:goal},(_,i)=>`<span class="${i<n?'inked':''}">${i<n?'✦':i+1}</span>`).join('')}</div>`
}
const count=c=>c.stamps||0
const group=(c,goal)=>count(c)>=goal?'ready':count(c)?'progress':'empty'
export function loyaltySummary(clients,goal){
 const totals={total:clients.length,withStamps:0,stamps:0,ready:0,progress:0,empty:0,redemptions:0}
 for(const c of clients){
  totals[group(c,goal)]++
  totals.stamps+=count(c)
  if(count(c))totals.withStamps++
  totals.redemptions+=c.redemptions?.length||0
 }
 return totals
}
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export function matchesClient(c,query){
 const q=fold(query),phone=digits(q)
 return !q||fold(c.name).includes(q)||!!(phone&&digits(c.phone||'').includes(phone))
}
export function loyaltyList(clients,goal,query='',filter='total'){
 return clients.filter(c=>matchesClient(c,query)&&(filter==='total'||group(c,goal)===filter))
  .sort((a,b)=>count(b)-count(a)||a.name.localeCompare(b.name,'pt-BR'))
}
const remaining=n=>n===1?'Falta 1 selo':'Faltam '+n+' selos'
export function progress(c,goal,view='profile'){
 const n=count(c),ready=n>=goal
 let label=n+'/'+goal+' selos'
 if(view==='list'&&ready)label='✦ '+n+'/'+goal+' · Prêmio pronto'
 if(view==='profile')label+=' · '+(ready?'Prêmio disponível!':remaining(goal-n).toLowerCase())
 return `<span class="card-progress ${ready?'is-ready':''}"><b>${label}</b><span class="meter" role="progressbar" aria-label="Selos de ${esc(c.name)}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(n,goal)}"><i style="width:${Math.min(n/goal,1)*100}%"></i></span></span>`
}
export function clientCard(db,c,msg,compact=false){
 const p=db.studio.loyaltyConfig,n=count(c),id=esc(c.id),r=c.redemptions?.length||0
 if(!p.enabled)return '<button data-do="loyaltySettings">Ativar cartão fidelidade</button>'
 const link=loyaltyLink(db,c),ready=n>=p.goal
 const status=ready?'✦ Prêmio pronto!':n?remaining(p.goal-n):'Início'
 const action=(key,label,disabled=false)=>`<button data-do="stamp" data-client="${id}" data-id="${key}" ${disabled?'disabled':''}>${label}</button>`
 return `<article class="panel stack pass client-pass ${ready?'ready':''}" data-card="${id}">
 ${compact?`<div class="row spread"><div><h2>${esc(c.name)}</h2><small>${esc(c.phone)}</small></div><span class="pass-state">${status}</span></div>`:
 `<div><span class="kicker">Cartão Fidelidade</span><h2>${esc(p.reward)}</h2><small>${esc(p.rule)}</small></div>`}
 <div class="pass-count">${progress(c,p.goal,compact?'grid':'profile')}${r?`<small>${r} ${r===1?'resgate':'resgates'}</small>`:''}</div>
 ${stamps(n,p.goal)}
 <div class="pass-actions">${action('1','+1 selo')}${action('-1','−1',!n)}
 ${ready||!compact?action('redeem','Resgatar prêmio',!ready):''}
 ${compact?`<button class="open-profile" data-do="viewProfile" data-client="${id}">Ver ficha →</button>`:''}</div>
 <div class="pass-share"><a href="${esc(link)}" target="_blank" rel="noreferrer">Abrir cartão ↗</a>${copyBtn(link,'Copiar link')}${wa(c.phone,msg,compact?'WhatsApp':'Enviar no WhatsApp')}</div>
 ${compact?'':'<small>Na prévia local, reenvie o link após alterar os selos. Confira o saldo nesta ficha antes do resgate.</small>'}</article>`
}
