import {esc,copyBtn,wa} from './ui-utils.js'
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
 return `<div class="stamps" style="--cols:${goal===6?3:goal===8?4:5}">${Array.from({length:goal},(_,i)=>`<span class="${i<n?'inked':''}">${i<n?'✦':i+1}</span>`).join('')}</div>`
}
export function clientCard(db,c,msg){
 const p=db.studio.loyaltyConfig,n=c.stamps||0
 if(!p.enabled)return '<a href="#site" class="line">Ativar cartão fidelidade em Meu Site →</a>'
 const link=loyaltyLink(db,c)
 return `<section class="panel stack pass"><span class="kicker">Cartão Fidelidade · ${n}/${p.goal} selos</span><h2>${esc(p.reward)}</h2>
 ${stamps(n,p.goal)}<small>${esc(p.rule)}</small>
 <div class="row">${[['1','+1 selo',false],['-1','−1',!n],['redeem','Resgatar prêmio',n<p.goal]].map(([id,label,off])=>`<button data-do="stamp" data-id="${id}" ${off?'disabled':''}>${label}</button>`).join('')}</div>
 <div class="row"><a href="${esc(link)}" target="_blank" rel="noreferrer">Abrir cartão ↗</a>${copyBtn(link,'Copiar link')}${wa(c.phone,msg,'Enviar no WhatsApp')}</div>
 <small>Prévia local. Reenvie o link após atualizar os selos. Confira o saldo nesta ficha antes do resgate.</small></section>`
}
