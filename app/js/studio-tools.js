import {esc,modal,field,select,money,copyBtn,wa,toast} from './ui-utils.js'
import {clock,minutes} from './storage.js'
import {deposit,brCode,paymentLink} from './pix-brcode.js'
import {qrSvg} from './qr.js'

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
 return `<section class="panel stack" data-tool="depositConfig" id="deposit"><h2>Sinal e pagamento</h2>
 ${toggle('Cobrar sinal no agendamento','enabled',d.enabled)}
 <div class="two">${select('Cálculo','type',[['percent','Percentual'],['fixed','Valor fixo']],d.type)}
 ${select('Percentual','percent',[50,30,20,100].map(n=>[n,n+'%']),d.percent)}
 ${field('Valor fixo (R$)','fixed',d.fixed||'','number','min="0" max="999999" step=".01"')}
 ${select('Simular serviço','simulate',services.map(x=>[x.id,x.name]))}</div>
 <output class="estimate" id="depositTotal"></output>
 <small>Use a chave Pix de Identidade e horários. Preencha os dados do recebedor para gerar o QR Code. Em testes, use dados fictícios.</small>
 <div class="two">${field('Recebedor','receiver',d.receiver||s.name)}${field('Cidade','city',d.city)}</div>
 <b>Cartão + Pix</b><p>Mercado Pago e InfinitePay são duas opções simples. Cole o link público geral ou substitua por serviço. Confira os valores no provedor.</p>
 ${field('Link de pagamento','link',d.link,'url','placeholder="https://"')}
 ${field('InfiniteTag sem $','handle',d.handle,'text','pattern="[a-zA-Z0-9_\\-]+"')}
 <small>Só com a tag, a cliente pede o link pelo WhatsApp. Para abrir o pagamento direto, cole o link. Nunca cole credenciais.</small>
 <details><summary>Conectar via API oficial (Mercado Pago / InfinitePay)</summary>
 <p>1. Configure a conta no provedor. 2. No servidor, crie o pedido com o valor do sinal via Checkout Pro ou Pix do Mercado Pago, ou envie a tag e os itens para /links da InfinitePay. 3. Valide a transação no provedor (na InfinitePay, /payment_check) antes de confirmar. Esta prévia usa conferência manual.</p></details></section>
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
 cfg[el.name]=el.type==='checkbox'?el.checked:['percent','fixed','goal'].includes(el.name)?Number(el.value):el.value.trim()
}
export function estimate(draft){
 const out=document.querySelector('#depositTotal')
 if(!out)return
 const picker=document.querySelector('[name=simulate]'),id=picker.value
 picker.innerHTML=draft.services.map(s=>`<option value="${esc(s.id)}" ${s.id===id?'selected':''}>${esc(s.name)}</option>`).join('')
 const {amount,balance}=deposit(draft.studio,draft.services.find(x=>x.id===picker.value))
 out.textContent=`Sinal ${money(amount)} · No estúdio ${money(balance)}`
 const fixed=document.querySelector('#deposit [name=type]').value==='fixed'
 for(const n of ['percent','fixed'])document.querySelector('#deposit [name='+n+']').closest('label').hidden=(n==='percent')===fixed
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
 const proof=`Olá! Quero enviar o comprovante do sinal de ${money(amount)} para ${service.name}.`
 return `<article class="stack payment"><h2>Sinal de ${money(amount)}</h2><small>Saldo no estúdio · ${money(balance)}</small>
 ${pix}${link?`<a class="btn primary" href="${esc(link.href)}" target="_blank" rel="noreferrer">Pagar sinal de ${money(amount)} via ${link.label} ↗</a><small>Confira o valor e o recebedor antes de pagar.</small>`:d.handle?`<b>InfinitePay · $${esc(d.handle)}</b>${wa(s.phone||'','Pode enviar o link InfinitePay para o sinal de '+money(amount)+'?','Solicitar link InfinitePay')}`:''}
 ${wa(s.phone||'',proof,'Enviar comprovante no WhatsApp')||copyBtn(proof,'Copiar mensagem de comprovante')}
 <small>O estúdio confere o recebimento antes de confirmar.</small></article>`
}
