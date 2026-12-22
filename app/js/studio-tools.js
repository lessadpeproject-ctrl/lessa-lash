import {esc,modal,field,select,money,copyBtn,wa,toast} from './ui-utils.js'
import {clock,minutes} from './storage.js'
import {deposit,depositGuide,brCode,paymentLink} from './pix-brcode.js'
import {visible} from './catalog.js'
import {qrSvg} from './qr.js'

const brl=n=>'R$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})
const toggle=(title,key,on)=>`<label class="switch"><input type="checkbox" name="${key}" ${on?'checked':''}><span></span>${title}</label>`
export function openHours(s,save){
 if(!s.start||!s.end||s.start>=s.end)return toast('Confira o expediente.',true)
 const times=[]
 for(let m=minutes(s.start);m<minutes(s.end);m+=30)times.push(clock(m))
 const p=s.pause||{}
 const el=modal('Horários abertos',`<form class="stack">
 <small>Inícios disponíveis no link · ${esc(s.start)} até ${esc(s.end)}. Serviços precisam terminar antes da pausa ou do fechamento.</small>
 <div class="row"><button type="button" data-grid="30">De 30 em 30 min</button><button type="button" data-grid="60">Só horas cheias</button><button type="button" data-grid="all">Marcar todos</button></div>
 <div class="row time-grid">${times.map(time=>`<button type="button" data-slot="${time}" aria-pressed="${!s.openSlots?.length||s.openSlots.includes(time)}">${time}</button>`).join('')}</div>
 <button type="button" data-lunch>Bloquear almoço 12h–13h30</button>
 ${toggle('Reservar pausa','pause',p.enabled)}
 <div class="two">${field('Início da pausa','from',p.start||'12:00','time','required')}${field('Fim','until',p.end||'13:30','time','required')}</div>
 <button class="primary">Salvar horários</button></form>`)
 const f=el.querySelector('form'),chips=[...f.querySelectorAll('[data-slot]')]
 function shade(){
  for(const b of chips)b.classList.toggle('paused-slot',f.pause.checked&&b.dataset.slot>=f.from.value&&b.dataset.slot<f.until.value)
 }
 f.oninput=shade;shade()
 f.onclick=e=>{
  const b=e.target,d=b.dataset
  if(d.grid)chips.forEach(c=>c.setAttribute('aria-pressed',d.grid!=='60'||c.dataset.slot.endsWith(':00')))
  if(d.slot)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
  if('lunch' in d){f.pause.checked=true;f.from.value='12:00';f.until.value='13:30';shade()}
 }
 f.onsubmit=async e=>{
  e.preventDefault()
  const openSlots=chips.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.slot)
  const pause={enabled:f.pause.checked,start:f.from.value,end:f.until.value}
  if(pause.enabled&&(!pause.start||pause.start>=pause.end))return toast('Confira a pausa.',true)
  if(!openSlots.some(t=>!pause.enabled||t<pause.start||t>=pause.end))return toast('Escolha um início livre.',true)
  try{await save({openSlots:openSlots.length===times.length?[]:openSlots,pause});el.close()}catch(err){toast(err.message,true)}
 }
}

export function studioTools({studio:s,services}){
 const d=s.depositConfig||{enabled:!!s.pix,percent:50,type:'percent'},l=s.loyaltyConfig
 const pct=Number.isFinite(Number(d.percent))?Math.max(1,Math.min(100,Number(d.percent))):50
 return `<section class="panel stack" data-tool="depositConfig" id="deposit"><h2>Sinal e pagamento</h2>
 ${toggle('Cobrar sinal antes do atendimento','enabled',d.enabled)}
 <p class="deposit-off" id="depositOffNote" ${d.enabled?'hidden':''}>Sinal desligado · Suas clientes agendam sem pagamento prévio e acertam 100% no estúdio.</p>
 <div class="stack" id="depositBody" ${d.enabled?'':'hidden'}>
 <div class="two">${select('Cálculo','type',[['percent','Percentual (%)'],['fixed','Valor fixo (R$)']],d.type||'percent')}
 ${select('Simular serviço','simulate',services.map(x=>[x.id,x.name]))}</div>
 <div class="stack" id="depositPctWrap">
 <div class="row pct-chips">${[20,30,40,50,100].map(n=>`<button type="button" data-pct="${n}" aria-pressed="${pct===n}">${n}%</button>`).join('')}</div>
 ${field('Porcentagem personalizada (1% a 100%)','percent',pct,'number','min="1" max="100" step="any"')}
 </div>
 ${field('Valor fixo (R$)','fixed',d.fixed||'','number','min="0" max="999999" step=".01"')}
 <output class="estimate" id="depositTotal"></output>
 <div class="stack deposit-summary" id="depositServices"></div>
 <small>Use a chave Pix de Identidade e horários. Preencha os dados do recebedor para gerar o QR Code. Em testes, use dados fictícios.</small>
 <div class="two">${field('Recebedor','receiver',d.receiver||s.name)}${field('Cidade','city',d.city)}</div>
 <b>Cartão + Pix</b><p>Mercado Pago e InfinitePay são duas opções simples. Crie links com o valor exato de cada serviço em Meus Trabalhos &amp; Modelos ou cole um link geral abaixo.</p>
 ${field('Link de pagamento geral (opcional)','link',d.link,'url','placeholder="https://"')}
 ${field('InfiniteTag sem $','handle',d.handle,'text','pattern="[a-zA-Z0-9_\\-]+"')}
 <small>Só com a tag, a cliente pede o link pelo WhatsApp. Para abrir o pagamento direto, cole o link. Nunca cole credenciais.</small>
 <details><summary>Conectar via API oficial (Mercado Pago / InfinitePay)</summary>
 <p>1. Configure a conta no provedor. 2. No servidor, crie o pedido com o valor do sinal via Checkout Pro ou Pix do Mercado Pago, ou envie a tag e os itens para /links da InfinitePay. 3. Valide a transação no provedor (na InfinitePay, /payment_check) antes de confirmar. Esta prévia usa conferência manual.</p></details>
 </div></section>
 <section class="panel stack" data-tool="loyaltyConfig" id="loyalty"><h2>Cartão Fidelidade Digital</h2>
 ${toggle('Ativar fidelidade','enabled',l.enabled)}
 ${select('Meta de selos','goal',[5,6,8,10],l.goal)}
 ${field('Prêmio','reward',l.reward)}${field('Regra ou validade','rule',l.rule)}
 ${toggle('Somar +1 selo automaticamente ao concluir atendimento','auto',l.auto)}
 <small>Compartilhe pela ficha da cliente. Cada link local mostra os selos no momento da cópia.</small></section>`
}
export function editTool(el,draft){
 const key=el.closest('[data-tool]')?.dataset.tool
 if(!key||el.name==='simulate')return
 const cfg=draft.studio[key]??={type:'percent',percent:50,enabled:!!draft.studio.pix,receiver:draft.studio.name}
 if(el.type==='checkbox')cfg[el.name]=el.checked
 else if(el.name==='percent'){
  const n=Number(el.value)
  cfg.percent=Number.isFinite(n)?Math.max(1,Math.min(100,n)):50
 }else if(['fixed','goal'].includes(el.name)){
  cfg[el.name]=Number(el.value)
 }else{
  cfg[el.name]=el.value.trim()
 }
}
export function estimate(draft){
 const out=document.querySelector('#depositTotal')
 if(!out)return
 const d=draft.studio.depositConfig||{enabled:!!draft.studio.pix,percent:50,type:'percent'}
 const on=Boolean(d.enabled)
 const body=document.querySelector('#depositBody'),off=document.querySelector('#depositOffNote')
 if(body)body.hidden=!on
 if(off)off.hidden=on
 const picker=document.querySelector('[name=simulate]'),id=picker.value
 picker.innerHTML=draft.services.map(s=>`<option value="${esc(s.id)}" ${s.id===id?'selected':''}>${esc(s.name)}</option>`).join('')
 const chosen=draft.services.find(x=>x.id===picker.value)||draft.services[0]
 const {amount,balance}=deposit(draft.studio,chosen)
 out.textContent=on?`Sinal ${brl(amount)} · Restante no estúdio ${brl(balance)}`:'Sinal desligado'
 const fixed=(d.type||'percent')==='fixed'
 const pctWrap=document.querySelector('#depositPctWrap')
 if(pctWrap)pctWrap.hidden=fixed
 const fixedLabel=document.querySelector('#deposit [name=fixed]')?.closest('label')
 if(fixedLabel)fixedLabel.hidden=!fixed
 document.querySelectorAll('#deposit [data-pct]').forEach(b=>b.setAttribute('aria-pressed',!fixed&&Number(b.dataset.pct)===Number(d.percent)))
 const listEl=document.querySelector('#depositServices')
 if(listEl){
  const generalLink=paymentLink(d.link)
  const items=visible(draft.services)
  listEl.innerHTML=`<b>Valor do sinal por serviço (${items.length})</b>`+items.map(sv=>{
   const g=depositGuide(draft.studio,sv)
   const badge=g.staleLink?'<span class="badge warn-badge">Atualizar link!</span>':g.link||generalLink?'<span class="badge ok-badge">Link pronto</span>':'<span class="badge">Só Pix</span>'
   const guideText=g.cents>0?`Crie link de <b>${brl(g.amount)}</b>`:'Preço R$ 0,00'
   return `<div class="line row spread"><span><b>${esc(sv.name)}</b><small>${brl(sv.price)} → ${guideText}</small></span>${badge}</div>`
  }).join('')
 }
}
export function paymentPanel(s,service,reference){
 const d=s.depositConfig||{}, {cents,amount,balance}=deposit(s,service)
 if(!cents)return ''
 const link=paymentLink(service.paymentUrl||d.link)
 let pix=''
 if(s.pix){
  try{
   const code=brCode({key:s.pix,name:d.receiver||s.name,city:d.city,cents,txid:reference.replace(/[^a-z0-9]/gi,'').slice(0,24)||'***'})
   pix=qrSvg(code,{label:'Pix do sinal'})+copyBtn(code,'Pix Copia e Cola')
  }catch{pix=`<small>QR indisponível. Confira os dados com o estúdio.</small>${copyBtn(s.pix,'Copiar chave Pix')}`}
 }
 if(!pix&&!link&&!d.handle)return `<article class="stack payment"><h2>Sinal de ${money(amount)}</h2><small>Combine o pagamento com o estúdio para confirmar a reserva.</small>${wa(s.phone||'','Como posso pagar o sinal de '+money(amount)+' para '+service.name+'?','Perguntar pelo WhatsApp')}</article>`
 const proof=`Olá! Quero enviar o comprovante do sinal de ${money(amount)} para ${service.name}.`
 return `<article class="stack payment"><h2>Sinal de ${money(amount)}</h2><small>Saldo no estúdio · ${money(balance)}</small>
 ${pix}${link?`<a class="btn primary" href="${esc(link.href)}" target="_blank" rel="noreferrer">Pagar sinal de ${money(amount)} via ${link.label} ↗</a><small>Confira o valor e o recebedor antes de pagar.</small>`:d.handle?`<b>InfinitePay · $${esc(d.handle)}</b>${wa(s.phone||'','Pode enviar o link InfinitePay para o sinal de '+money(amount)+'?','Solicitar link InfinitePay')}`:''}
 ${wa(s.phone||'',proof,'Enviar comprovante no WhatsApp')||copyBtn(proof,'Copiar mensagem de comprovante')}
 <small>O estúdio confere o recebimento antes de confirmar.</small></article>`
}
