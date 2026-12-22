import {loyaltyLink} from './loyalty.js'
import {deposit} from './pix-brcode.js'
import {field,select} from './ui-utils.js'
import {$,esc,day,date,money,wa,copyBtn,toast,modal,values,icon} from './ui-utils.js'
import {radar} from './storage.js'
import {siteLink,siteOf} from './site-builder.js'

export const variables=['{cliente}','{servico}','{data}','{hora}','{valor}','{estudio}','{endereco}','{pix}','{link}','{sinal}','{percentual_sinal}','{link_fidelidade}']
export const defaults=[
 {id:'confirmacao',title:'Confirmação de agendamento',when:'Assim que o horário é marcado',text:'Oi, {cliente}! Seu horário está reservado no {estudio}.\nServiço: {servico}\nData: {data} às {hora}\nValor: {valor}\nEndereço: {endereco}\nQualquer ajuste, é só responder por aqui.'},
 {id:'lembrete',title:'Lembrete 24h + pré-cuidados',when:'Um dia antes do atendimento',text:'Oi, {cliente}! Passando para lembrar do seu horário amanhã, {data} às {hora}, para {servico}.\nPara a sessão render mais: venha sem maquiagem nos olhos, evite rímel e produtos oleosos e, se usar lentes, traga o estojo.\nPode me confirmar com um OK?'},
 {id:'sinal',title:'Sinal Pix',when:'Agendamentos aguardando sinal',text:'Oi, {cliente}! Para garantir seu horário de {servico} em {data} às {hora}, o sinal de {sinal} pode ser enviado pelo Pix abaixo.\nChave Pix: {pix}\nDepois é só mandar o comprovante por aqui.'},
 {id:'pos',title:'Pós-atendimento 24h',when:'No dia seguinte à sessão',text:'Oi, {cliente}! Como estão os cílios depois da sessão de ontem?\nNas primeiras 24h evite água, vapor e sauna. Depois, lave com espuma própria e penteie pela manhã.\nQualquer dúvida, me chama por aqui.'},
 {id:'manutencao',title:'Manutenção (15/20/25 dias)',when:'Quando a cliente entra no Radar',text:'Oi, {cliente}! Já faz {dias} dias desde o seu {servico}. É um bom momento para a manutenção.\nQuer que eu reserve um horário? Os horários livres estão aqui: {link}'},
 {id:'resgate',title:'Resgate de cliente sumida (30+ dias)',when:'30 dias ou mais sem retorno',text:'Oi, {cliente}! Sentimos sua falta no {estudio}.\nSe quiser voltar a cuidar do olhar, os horários livres estão aqui: {link}\nSe preferir, me responde que eu encontro um horário para você.'},
 {id:'aniversario',title:'Feliz aniversário',when:'No dia do aniversário',text:'Feliz aniversário, {cliente}! O {estudio} deseja um ano lindo para você.\nObrigada por confiar o seu olhar a mim.'},
 {id:'fidelidade',title:'Cartão Fidelidade',when:'Após concluir o atendimento',text:'Oi, {cliente}! Aqui está seu cartão do {estudio}: {link_fidelidade}'},
 {id:'avaliacao',title:'Pedido de avaliação e indicação',when:'Depois do atendimento, quando fizer sentido',text:'Oi, {cliente}! Que bom ter você no {estudio}.\nSe gostou do resultado, sua opinião me ajuda muito. Pode me contar como foi?\nE se alguma amiga quiser agendar, o link é {link}'}
]
const order=['sinal','confirmacao','lembrete','pos','aniversario','manutencao','resgate','avaliacao','fidelidade']

// Troca as variáveis. Linhas com variável vazia saem da mensagem (ex.: sem Pix ou endereço).
export function fill(text,v){
 return String(text).split('\n').map(line=>{
  let empty=false
  const out=line.replace(/\{(\w+)\}/g,(m,k)=>{if(!(k in v))return m;const val=v[k];if(val===''||val==null){empty=true;return ''}return String(val)})
  return empty?null:out
 }).filter(l=>l!==null).join('\n').trim()
}
export function templatesOf(db){
 return defaults.map(d=>{const o=db.waTemplates?.[d.id]||{};return {...d,text:o.text??d.text,active:o.active??(d.id!=='fidelidade'),custom:o.text!=null&&o.text!==d.text}})
}
export function vars(db,{client,event,days,service}={}){
 const s=db.studio,ev=event||{},sv=ev.service||service||{}
 const amount=deposit(s,sv)
 return {sinal:amount.cents?money(amount.amount):'',percentual_sinal:amount.cents?amount.percent+'%':'',link_fidelidade:loyaltyLink(db,client),cliente:(client?.name||'').split(' ')[0],servico:sv.name||'',data:ev.date?date(ev.date,{weekday:'long',day:'numeric',month:'long'}):'',hora:ev.time||'',valor:sv.price!=null?money(sv.price):'',estudio:s.name,endereco:s.address||'',pix:s.pix||'',link:siteLink(db),dias:days??''}
}
export function compose(db,id,data){
 const t=templatesOf(db).find(x=>x.id===id)
 return t?fill(t.text,vars(db,data)):''
}
// Fila do dia: uma mensagem por gatilho e referência, com registro anti-duplicidade em db.waLog.
export function queue(db,t=day()){
 const tpl=templatesOf(db),on=id=>tpl.find(x=>x.id===id)?.active
 const sent=new Set((db.waLog||[]).filter(l=>l.date===t).map(l=>l.key))
 const find=id=>db.clients.find(c=>c.id===id),items=[]
 const add=(trigger,client,detail,data,ref)=>{
  if(!on(trigger)||!client)return
  const key=`${t}:${trigger}:${ref||client.id}`
  items.push({key,trigger,title:tpl.find(x=>x.id===trigger).title,client,detail,msg:compose(db,trigger,{client,...data}),sent:sent.has(key),data})
 }
 const tomorrow=day(1,t),open=db.events.filter(e=>!['Concluído','Faltou'].includes(e.status)&&e.date>=t)
 for(const e of open){
  const c=find(e.client),when=`${date(e.date)} às ${e.time} · ${e.service.name}`
  if(e.status==='Aguardando Sinal'&&db.studio.pix&&on('sinal'))add('sinal',c,'Sinal pendente · '+when,{event:e},e.id)
  else if(e.created===t&&on('confirmacao'))add('confirmacao',c,'Novo horário · '+when,{event:e},e.id)
  if(e.date===tomorrow)add('lembrete',c,'Amanhã · '+e.time+' · '+e.service.name,{event:e},e.id)
 }
 for(const e of db.events.filter(e=>e.status==='Concluído'&&e.date===day(-1,t)))add('pos',find(e.client),'Atendida ontem · '+e.service.name,{event:e},e.id)
 if(db.studio.loyaltyConfig?.enabled)for(const e of db.events.filter(e=>e.status==='Concluído'&&e.date===t))add('fidelidade',find(e.client),'Cartão atualizado',{event:e},e.id)
 for(const c of db.clients)if(c.birthday&&c.birthday.slice(5)===t.slice(5))add('aniversario',c,'Aniversário hoje',{})
 for(const c of radar(db)){
  if(open.some(e=>e.client===c.id))continue
  add(c.days>=30?'resgate':'manutencao',c,`Há ${c.days} dias · ${c.last.service.name}`,{event:{...c.last,date:'',time:''},days:c.days})
 }
 return items.sort((a,b)=>order.indexOf(a.trigger)-order.indexOf(b.trigger))
}
export function webhookEvent(db,item,now=new Date()){
 const e=item?.data?.event,s=db.studio
 return {evento:'whatsapp.'+(item?.trigger||'lembrete'),estudio:{slug:siteOf(db).slug,nome:s.name},cliente:{nome:item?.client?.name||'',telefone:item?.client?.phone||''},agendamento:e?{servico:e.service?.name||'',data:e.date||'',hora:e.time||'',valor:e.service?.price??null}:null,mensagem:item?.msg||'',gerado_em:now.toISOString()}
}

let open=''
const sample=db=>{
 const e=[...db.events].filter(e=>e.date>=day()&&e.status!=='Faltou').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0]||db.events[0]
 return {client:e?db.clients.find(c=>c.id===e.client):db.clients[0]||{name:'Marina'},event:e||{date:day(1),time:'10:00',service:db.services[0]},days:20}
}
const bubble=text=>`<div class="bubble">${esc(text).replaceAll('\n','<br>')}</div>`
const groups=[['tomorrow','Confirmação de amanhã','Todas as reservas de amanhã, inclusive as novas.'],['return','Retorno / Manutenção','Prazo do serviço (15, 20, 25 dias ou personalizado) e resgate a partir de 30 dias.']]
const modes=[['manual','Manual (1 clique no WhatsApp)'],['auto','Automático (pré-programado)']]
export function schedule(settings,item){
 const group=item.trigger==='lembrete'?'tomorrow':['resgate','manutencao'].includes(item.trigger)?'return':''
 const mode=settings.overrides?.[item.key]||settings[item.trigger+'Mode']||settings[group+'Mode']||'manual'
 return {group,mode,time:settings[group+'Time']}
}
export const modeLabel=(s,k)=>`<small>${s[k+'Mode']==='auto'?'Pré-programado · Automático':'Manual'} · ${esc(s[k+'Time'])}</small>`
function controls(s){
 return `<form class="panel stack" data-form="waSchedule"><div class="two">${groups.map(([k,title,hint])=>`<div class="stack"><h2>${title}</h2>${modeLabel(s,k)}<small>${hint}</small>
 ${select('Modo',k+'Mode',modes,s[k+'Mode'])}${field('Horário preferido',k+'Time',s[k+'Time'],'time','required')}</div>`).join('')}</div>
 <label class="switch"><input type="checkbox" name="all"><span></span>Aplicar a todas de amanhã, inclusive exceções</label>
 <p>Na prévia, nada é enviado sozinho. O disparo em segundo plano depende de conectar o número oficial à WhatsApp Cloud API e ativar a rotina na nuvem.</p>
 <button class="primary">Salvar preferências</button></form>`
}
function override(s,item){
 const {group,mode,time}=schedule(s,item)
 if(!group)return ''
 return `<div class="row">${mode==='auto'?`<b class="pill">Pré-programado · Automático · ${esc(time)}</b>`:'<small>Manual</small>'}
 <button data-do="toggleMode" data-id="${esc(item.key)}">Usar ${mode==='auto'?'manual':'automático'} só aqui</button></div>`
}
export function waView({db}){
 const list=queue(db),done=list.filter(i=>i.sent).length,tpl=templatesOf(db),ex=sample(db),hook=db.waSettings?.webhook||''
 return `${controls(db.waSettings)}<div class="columns wa">
 <section class="panel stack"><div class="row spread"><div><span class="kicker">Envio assistido · 1 clique</span><h2>Fila inteligente do dia</h2></div><b class="counter" id="waCount">${done} de ${list.length} enviadas</b></div>
 <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${done}"><i style="width:${list.length?done/list.length*100:0}%"></i></div>
 ${list.map(i=>`<article class="line queue-item ${i.sent?'sent':''}"><div class="row spread"><div><span class="pill trig-${i.trigger}">${esc(i.title)}</span><b>${esc(i.client.name)}</b><small>${esc(i.detail)}</small></div>${i.sent?'<span class="ok">✓ Enviada</span>':''}</div>
 ${override(db.waSettings,i)}<p class="snippet">${esc(i.msg)}</p><div class="row">${i.sent?'':wa(i.client.phone,i.msg,schedule(db.waSettings,i).mode==='auto'?'Enviar agora manualmente':'Enviar no WhatsApp')}${copyBtn(i.msg)}${i.sent?`<button data-do="waUnsent" data-id="${esc(i.key)}">Desfazer</button>`:`<button data-do="waSent" data-id="${esc(i.key)}">Marcar como enviada</button>`}</div></article>`).join('')||'<p>Nenhuma mensagem pendente hoje. A fila se monta sozinha com confirmações, retornos e aniversários.</p>'}
 </section>
 <div class="stack"><section class="panel stack honest">${icon(9)}<h2>Como funciona a automação</h2>
 <p><b>Envio assistido em 1 clique.</b> O app monta cada mensagem com os dados da cliente e abre o WhatsApp já preenchido. Você confere e toca em enviar.</p>
 <p>Funciona sem mensalidade e sem conectar seu número a serviços não oficiais, que é o que costuma levar a bloqueio do chip.</p>
 <p><b>Envio 100% automático em segundo plano</b> exige um servidor e a API oficial do WhatsApp (ou um fluxo n8n). O app já gera os eventos prontos para essa etapa.</p></section>
 <form class="panel stack" data-form="waHook"><h3>URL de webhook <small>avançado · opcional</small></h3><label>Endereço do seu fluxo<input name="webhook" type="url" inputmode="url" placeholder="https://seu-fluxo.exemplo/webhook" value="${esc(hook)}" pattern="https://.*"></label>
 <small>Nesta versão nada é enviado para essa URL. Ela fica guardada para quando a integração for ativada.</small>
 <details><summary>Ver exemplo do evento (JSON)</summary><pre>${esc(JSON.stringify(webhookEvent(db,list[0]||{trigger:'lembrete',client:ex.client,msg:compose(db,'lembrete',ex),data:{event:ex.event}}),null,2))}</pre></details><button class="primary">Salvar webhook</button></form></div></div>
 <section class="panel stack"><div class="row spread"><div><span class="kicker">${tpl.length} gatilhos</span><h2>Mensagens automáticas</h2></div><small>Prévia com dados de ${esc(ex.client.name)}</small></div>
 ${tpl.map(t=>`<details class="tpl" data-tpl="${t.id}" ${open===t.id?'open':''}><summary><span><b>${esc(t.title)}</b><small>${esc(t.when)}${t.custom?' · editado':''}</small></span><span class="pill ${t.active?'':'paused'}">${t.active?'Ativo':'Pausado'}</span></summary>
 <form class="stack" data-form="waTemplate" data-id="${t.id}"><label class="switch"><input type="checkbox" name="active" data-wa-toggle="${t.id}" ${t.active?'checked':''}><span></span>${t.active?'Ativo na fila do dia':'Pausado'}</label>
 <div class="two tpl-edit"><div class="stack"><div class="row vars">${[...variables,...(t.id==='manutencao'?['{dias}']:[])].map(v=>`<button type="button" data-do="insertVar" data-id="${v}">${v}</button>`).join('')}</div>
 <label>Texto da mensagem<textarea name="text" rows="7" maxlength="900">${esc(t.text)}</textarea></label></div>
 <div class="stack"><small>Prévia ao vivo</small><div class="chat" id="prev-${t.id}">${bubble(fill(t.text,vars(db,ex)))}</div></div></div>
 <div class="row"><button class="primary">Salvar mensagem</button><button type="button" data-do="waRestore" data-id="${t.id}">Restaurar padrão</button></div></form></details>`).join('')}</section>`
}
export function waActions(ctx){
 const mark=(key,on)=>ctx.save(d=>{
  const t=day()
  d.waLog=(d.waLog||[]).filter(l=>l.key!==key&&l.date>=day(-30))
  if(on)d.waLog.push({key,date:t,at:new Date().toISOString()})
 },on?'Marcada como enviada':'Envio desfeito')
 document.addEventListener('input',e=>{
  const f=e.target.closest('[data-form=waTemplate]')
  if(f&&e.target.name==='text')$('#prev-'+f.dataset.id).innerHTML=bubble(fill(e.target.value,vars(ctx.db,sample(ctx.db))))
 })
 document.addEventListener('change',e=>{
  const id=e.target.dataset.waToggle;if(!id)return
  open=id
  ctx.save(d=>{d.waTemplates??={};d.waTemplates[id]={...d.waTemplates[id],active:e.target.checked}},e.target.checked?'Gatilho ativado':'Gatilho pausado')
 })
 document.addEventListener('toggle',e=>{if(e.target.matches?.('details.tpl')&&e.target.open)open=e.target.dataset.tpl},true)
 return {
  waSchedule:v=>ctx.save(d=>{
   const {all,...prefs}=v,s=d.waSettings
   Object.assign(s,prefs)
   for(const k in s.overrides)if(!k.startsWith(day()+':')||all&&k.includes(':lembrete:'))delete s.overrides[k]
  },'Preferências salvas · nenhum envio automático local'),
  toggleMode:key=>ctx.save(d=>{
   const item=queue(d).find(i=>i.key===key)
   if(item)d.waSettings.overrides[key]=schedule(d.waSettings,item).mode==='auto'?'manual':'auto'
  },'Exceção salva para hoje'),
  waSent:key=>mark(key,true),waUnsent:key=>mark(key,false),
  insertVar:(v,b)=>{
   const ta=b.closest('form').querySelector('textarea'),[s,e]=[ta.selectionStart,ta.selectionEnd]
   ta.setRangeText(v,s,e,'end');ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}))
  },
  waTemplate:(v,f)=>{open=f.dataset.id;return ctx.save(d=>{
   if(!v.text.trim())throw Error('Escreva a mensagem antes de salvar.')
   d.waTemplates??={};d.waTemplates[f.dataset.id]={...d.waTemplates[f.dataset.id],text:v.text.trim(),active:!!v.active}
  },'Mensagem salva')},
  waRestore:id=>{open=id;return ctx.save(d=>{if(d.waTemplates?.[id])delete d.waTemplates[id].text},'Texto padrão restaurado')},
  waHook:v=>ctx.save(d=>{
   const url=v.webhook.trim()
   if(url&&!/^https:\/\/[^\s]+$/.test(url))throw Error('Use um endereço que comece com https://')
   d.waSettings={...d.waSettings,webhook:url}
  },'Webhook guardado · nada foi enviado')
 }
}
