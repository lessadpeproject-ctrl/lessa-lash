import {esc,field,phoneField,select,money,toast} from './ui-utils.js'
import {categories,models,photos,imageURL,visible,week} from './catalog.js'
import {deposit,depositGuide,paymentLink} from './pix-brcode.js'
import {resize} from './signature-pad.js'

const brl=n=>'R$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})
const copyNum=n=>Number(n||0).toFixed(2).replace('.',',')
const toggle=(key,label,item)=>`<label class="switch"><input type="checkbox" name="${key}" ${item[key]?'checked':''}><span></span>${label}</label>`
const action=(k,label,id='',attrs='')=>`<button type="button" data-model="${k}" data-index="${id}" ${attrs}>${label}</button>`
const labels=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']
export function identity(s){
 return `<section class="panel stack" id="identity"><h2>Identidade, contato e horários do estúdio</h2>
 <button type="button" data-do="siteHours">Horários abertos</button><div class="two">${field('Estúdio','name',s.name,'text','required')}${field('Profissional','pro',s.pro)}${phoneField(s.phone,false)}${field('Instagram','insta',s.insta)}${field('Endereço','address',s.address)}${field('Chave Pix (opcional)','pix',s.pix)}${field('Abertura','start',s.start,'time','required')}${field('Fechamento','end',s.end,'time','required')}</div>
 <fieldset class="chips-field"><legend>Dias de atendimento</legend><div class="row">${week.map(d=>`<label class="chip"><input type="checkbox" name="workDay" value="${d}" ${s.workDays.includes(d)?'checked':''}><span>${labels[d]}</span></label>`).join('')}</div></fieldset></section>`
}
export function depositBox(studio,s,i){
 const g=depositGuide(studio,s)
 if(!g.enabled)return '<small class="deposit-off">Sinal desligado · Cliente paga 100% no estúdio</small>'
 if(!g.cents)return '<small class="deposit-off">Informe um preço acima de R$ 0,00 para calcular o valor do sinal.</small>'
 const label=studio?.depositConfig?.type==='fixed'?'fixo':`${g.percent}%`
 const val=brl(g.amount),bal=brl(g.balance),cp=copyNum(g.amount)
 const stale=g.staleLink?`<div class="warn deposit-stale stack"><span>Atenção: o sinal mudou para <b>${val}</b> (o link salvo era de ${brl(g.previousAmount)}). Crie um novo link de <b>${val}</b> e substitua abaixo para evitar erro.</span><div><button type="button" data-model="ackLink" data-index="${i}">Já atualizei o link</button></div></div>`:''
 const invalid=g.invalidUrl?'<small class="deposit-invalid">Use link https:// do Mercado Pago ou InfinitePay. Nunca cole senhas ou tokens.</small>':''
 return `<div class="deposit-box stack"><b>Sinal (${label}): ${val} · Restante no estúdio: ${bal}</b>
 <p>Crie um link de pagamento de <b>${val}</b> no Mercado Pago ou InfinitePay e cole abaixo (no Pix do app, o QR Code já vai automático nesse valor).</p>
 <div class="row"><button type="button" data-copy="${cp}">Copiar valor (${cp})</button></div>${stale}${invalid}</div>`
}
function row(s,i,list,studio){
 const img=imageURL(s.image)
 const g=depositGuide(studio,s)
 return `<details class="model" data-row="${i}" ${i===0?'open':''}>
 <summary><img class="model-photo" src="${esc(img)}" alt=""><span><b>${esc(s.name)}</b><small>${detail(s)}</small></span></summary>
 <div class="model-fields stack">
 <div class="model-main"><img class="model-photo" src="${esc(img)}" alt="Foto do trabalho"><div class="stack">
 ${field('Nome do trabalho','workName',s.name,'text','required')}${select('Categoria','category',categories,s.category)}
 </div></div>
 <div class="row">${action('photos','Escolher foto pronta')}<label class="btn model-upload">Enviar minha foto<input type="file" accept="image/*" data-model-photo></label></div>
 <div class="model-options" hidden>${photos.map((p,j)=>action('pick',`<img src="${imageURL(p)}" alt="Foto ${j+1} · ${p.replaceAll('-',' ')}">`,j)).join('')}</div>
 <label>Descrição para a cliente<textarea name="description" rows="2" maxlength="200">${esc(s.description)}</textarea></label>
 <div class="model-numbers">${field('Preço (R$)','price',s.price,'number','required min="0" step=".01" max="999999"')}${field('Duração (min)','duration',s.duration,'number','required min="1" max="1440"')}${field('Retorno (dias)','interval',s.interval,'number','required min="1" max="180"')}</div>
 <div data-deposit-box>${depositBox(studio,s,i)}</div>
 <div class="model-pay-field" ${g.enabled?'':'hidden'}>${field('Link de pagamento deste serviço (opcional)','paymentUrl',s.paymentUrl,'url','placeholder="Usar link geral"')}</div>
 <div class="row">${toggle('visibleOnSite','Mostrar no link',s)}${toggle('featured','Mais pedido',s)}</div>
 <div class="row">${action('up','↑ Subir',i,i?'':'disabled')}${action('down','↓ Descer',i,i===list.length-1?'disabled':'')}${action('remove','Excluir',i)}</div>
 </div></details>`
}
const detail=s=>(s.visibleOnSite?'':'Oculto · ')+s.duration+' min · '+money(s.price)
export function editor(services,studio){
 return `<section id="model-editor" class="panel stack"><div><h2>Meus Trabalhos &amp; Modelos</h2><small>Catálogo do seu link</small></div>
 <details class="model-library"><summary>Adicionar modelos prontos em 1 clique</summary><small>Fotos ilustrativas e valores de exemplo. Ajuste antes de publicar.</small><div class="row">${models.map((m,i)=>action('add',esc(m.name),i)).join('')}</div></details>
 <div class="row spread">${action('new','+ Criar trabalho próprio')}<button class="dark">Salvar trabalhos</button></div>
 <div id="model-list">${services.map((s,i)=>row(s,i,services,studio)).join('')}</div></section>`
}
export function refreshDepositGuides(draft){
 document.querySelectorAll('#model-list .model').forEach(card=>{
  const i=Number(card.dataset.row),s=draft.services[i]
  if(!s)return
  const box=card.querySelector('[data-deposit-box]')
  if(box)box.innerHTML=depositBox(draft.studio,s,i)
  const payField=card.querySelector('.model-pay-field')
  if(payField)payField.hidden=!depositGuide(draft.studio,s).enabled
 })
}
export function editDraft(el,draft){
 const s=draft.studio
 if(el.closest('#identity')){
  if(el.name==='workDay')s.workDays=[...el.form.querySelectorAll('[name=workDay]:checked')].map(b=>+b.value)
  else s[el.name]=el.value
 }
 const card=el.closest('.model')
 if(!card||el.type==='file')return
 const item=draft.services[card.dataset.row]
 if(el.name==='visibleOnSite'&&!el.checked&&visible(draft.services).length===1&&item.visibleOnSite){
  el.checked=true;toast('Mantenha um trabalho visível.',true);return
 }
 if(el.name==='paymentUrl'){
  const url=el.value.trim()
  item.paymentUrl=url
  if(url&&paymentLink(url))item.paymentUrlCents=deposit(draft.studio,item).cents
  else delete item.paymentUrlCents
 }else{
  item[el.name==='workName'?'name':el.name]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value
 }
 card.querySelector('summary b').textContent=item.name
 card.querySelector('summary small').textContent=detail(item)
 return item.id
}
export function bindEditor(getDraft,preview){
 document.addEventListener('click',e=>{
  const b=e.target.closest('#model-editor [data-model]')
  if(!b)return
  const draft=getDraft(),{services:list,studio}=draft,card=b.closest('.model'),key=b.dataset.model,n=+b.dataset.index
  let i=Number(card?.dataset.row)
  if(key==='ackLink'){
   const item=list[i]
   if(item){item.paymentUrlCents=deposit(studio,item).cents;preview(item.id);toast('Valor do link atualizado!')}
   return
  }
  if(key==='photos'){const box=card.querySelector('.model-options');box.hidden=!box.hidden;return}
  if(key==='pick'){list[i].image=photos[n];card.querySelector('.model-options').hidden=true;setPhoto(card,list[i]);return}
  if(key==='new'||key==='add'){
   const model=key==='new'?{...models[0],name:'Novo trabalho',description:'',price:0}:models[n]
   list.push({...model,id:crypto.randomUUID()});i=list.length-1
   b.closest('section').querySelector('.model-library').open=false
  }else if(key==='remove'){
   if(list[i].visibleOnSite&&visible(list).length===1)return toast('Mantenha um trabalho visível.',true)
   if(!confirm('Excluir este trabalho do catálogo? Os agendamentos anteriores serão mantidos.'))return
   list.splice(i,1);i=Math.min(i,list.length-1)
  }else{
   const target=i+(key==='up'?-1:1)
   list.splice(target,0,list.splice(i,1)[0]);i=target
  }
  const box=document.querySelector('#model-list')
  box.innerHTML=list.map((s,idx)=>row(s,idx,list,studio)).join('')
  box.querySelectorAll('details').forEach((d,j)=>d.open=j===i)
  box.children[i].scrollIntoView({block:'start'})
  preview(list[i].id)
 })
 function setPhoto(card,s){
  card.querySelectorAll('.model-photo').forEach(img=>{img.hidden=false;img.src=imageURL(s.image)})
  preview(s.id)
 }
 document.addEventListener('change',async e=>{
  const input=e.target
  if(!input.matches('[data-model-photo]')||!input.files.length)return
  const card=input.closest('.model'),s=getDraft().services[card.dataset.row]
  try{
   let result=await resize(input.files[0],480)
   if(result.length>115000)result=await resize(input.files[0],320)
   if(!card.isConnected)return toast('Selecione a foto novamente.',true)
   s.image=result;setPhoto(card,s)
  }catch{toast('Escolha uma foto válida.',true)}
  finally{input.value=''}
 })
}
