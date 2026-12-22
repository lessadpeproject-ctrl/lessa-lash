import {clientCard,loyaltySummary,loyaltyList,matchesClient,progress} from './loyalty.js'
import {stampClient} from './storage.js'
import {compose} from './whatsapp.js'
import {$,esc,field,phoneField,select,day,date,modal,wa,toast,digits,values,slugify,download} from './ui-utils.js'
import {BRAND_CONFIG as B} from './brand-config.js'
import {styles,presets,pad,gaze,arcs,browPreset,browSVG,shapes,goals,advise,drawCard} from './eye-map.js'
import {signature,resize} from './signature-pad.js'
import {questions,preview} from './materials.js'
let brow,mode='both'
const browHistory=c=>c.brows?.length?c.brows:c.brow?[c.brow]:[]
const measurement=(title,key,min=0,max=24)=>field(title,key,brow[key],'number','min="'+min+'" max="'+max+'" step=".1" required')
const lashKeys=['curve','thick','glue','humidity','temp','stars']
function lashRecord(){
 const record={...draft,stars:Number(draft.stars)||3,date:day()}
 for(const k of Object.keys(record))if(/^z[0-4]$/.test(k))delete record[k]
 return record
}
function browFields(){
 return `<div class="stack" id="browFields">
 <div class="row presets">${Object.keys(arcs).map(a=>`<button type="button" data-do="browPreset" data-id="${a}" class="${brow.arch===a?'active':''}">${a}</button>`).join('')}</div>
 <div class="three">${measurement('I · Início (mm)','start')}${measurement('A · Ponto alto (mm)','apex')}${measurement('C · Cauda (mm)','tail')}${measurement('Espessura (mm)','width',1,12)}${measurement('Simetria (mm)','symmetry',-5,5)}
 ${select('Formato do arco','arch',Object.keys(arcs),brow.arch)}</div>
 <small>Alturas em relação à linha de base. Simetria desloca o lado direito no desenho.</small>
 <div class="two">${select('Técnica','technique',['Design','Design + Henna','Design + Tintura','Brow Lamination','Epilação com linha','Reconstrução'],brow.technique)}
 ${field('Cor','tone',brow.tone)}${field('Subtom','undertone',brow.undertone)}${field('Marca','brand',brow.brand)}
 ${field('Tempo (min)','minutes',brow.minutes,'number','min="0" max="600"')}${select('Formato de rosto','face',['Oval','Redondo','Quadrado','Coração','Longo','Diamante'],brow.face)}</div>
 <label>Observações<textarea name="notes" rows="3" maxlength="400">${esc(brow.notes)}</textarea></label></div>`
}
let selected,draft,draftSig,ink,consult={shape:'Amendoado',goal:'Abrir o olhar'},pending
const mine=db=>db.customPresets||[]
function adviceCard(){
 const r=advise(consult.shape,consult.goal)
 return `<div class="advice"><div class="advice-head"><div class="stack"><small>Recomendação para ${esc(consult.shape.toLowerCase())}</small><h3>${esc(r.style)}</h3>
 <div class="chips"><span>Curvatura <b>${r.curve}</b></span><span>Espessura <b>${r.thick}</b></span><span><b>${r.z.join(' · ')}</b> mm</span></div></div>${pad(r.z)}</div>
 <p>${esc(r.why)}</p><p class="avoid"><b>Evite</b> ${esc(r.avoid)}</p><button type="button" class="primary" data-do="applyAdvice">Aplicar no Mapa</button></div>`
}
function compare(){
 if(!draft.before||!draft.after)return ''
 return `<div class="compare-slider" style="--pos:50%"><img src="${draft.after}" alt="Depois"><img class="before" src="${draft.before}" alt="Antes"><span class="tag-l">Antes</span><span class="tag-r">Depois</span><input type="range" min="0" max="100" value="50" aria-label="Comparar antes e depois" data-compare></div>`
}
function profile(c,db){
 const map=c.maps.at(-1)||{style:'Natural',z:presets.Natural,thick:'0.07',curve:'C',stars:3}
 const sig=c.id+JSON.stringify([c.maps.at(-1),browHistory(c).at(-1)])
 if(sig!==draftSig){draft=structuredClone(map)
 brow={...browPreset('Natural / Reto Suave'),technique:'Design',face:'Oval',...browHistory(c).at(-1)}
 if(brow.technique==='Henna')brow.technique='Design + Henna'
 mode=c.lastMapMode||'both';draftSig=sig;consult={shape:map.shape||'Amendoado',goal:map.goal||'Abrir o olhar'}}

 return `<div class="stack"><section class="panel stack"><div class="row spread"><div><h2>${esc(c.name)}</h2><small>${esc(c.phone)} · Aniversário ${c.birthday?esc(c.birthday.split('-').reverse().join('/')):'pendente'}</small></div><div class="row">${wa(c.phone,'Oi, '+c.name+'!')}<button data-do="editClient">Editar</button></div></div>${c.note?`<div class="warn">${esc(c.note)}</div>`:''}
 <div class="row"><button data-do="history">Histórico</button><button data-do="intake">Anamnese digital</button><button data-do="sheet">Ficha A4</button></div></section>
 ${clientCard(db,c,compose(db,'fidelidade',{client:c}))}
 <section class="panel stack advisor" id="advisor" ${mode==='brow'?'hidden':''}><div class="row spread"><div><span class="kicker">Mapa do Olhar Studio</span><h2>Consultor de visagismo</h2></div><small>Sugestão de partida · avalie sempre ao vivo</small></div>
 <div class="two">${select('Formato do olho','shape',shapes,consult.shape)}${select('Objetivo','goal',goals,consult.goal)}</div><div id="advice">${adviceCard()}</div></section>
 <form class="panel stack" data-form="saveMap"><div class="row spread"><h2>Mapa do Olhar</h2><span class="kicker" id="style" ${mode==='brow'?'hidden':''}>${esc(draft.style)}</span></div>
 <div class="row filters">${[['both','Cílios + Sobrancelhas'],['lash','Só Cílios'],['brow','Só Sobrancelhas']].map(([k,title])=>`<button type="button" data-do="mapMode" data-id="${k}" aria-pressed="${mode===k}" class="${mode===k?'active':''}">${title}</button>`).join('')}</div>
 <div class="mapping stack">
 <div id="eyes" ${mode==='brow'?'hidden':''}>${eyes()}</div>
 <div id="browDiagram" ${mode==='lash'?'hidden':''}>${browSVG(brow)}</div></div>
 <fieldset class="stack" id="lashFields" ${mode==='brow'?'hidden disabled':''}><h3>Cílios</h3>
 <div class="row presets">${styles.map(s=>`<button type="button" class="${s===draft.style?'active':''}" data-do="preset" data-id="${esc(s)}">${esc(s)}</button>`).join('')}${mine(db).map(p=>`<button type="button" class="mine ${p.name===draft.style?'active':''}" data-do="preset" data-id="${esc(p.name)}">★ ${esc(p.name)}</button>`).join('')}</div>
 <small>Toque em uma zona para somar 1 mm ou selecione abaixo.</small>
 <div class="zones">${draft.z.map((n,i)=>select('Z'+(i+1),'z'+i,[7,8,9,10,11,12,13,14,15,16],n)).join('')}</div>
 <div class="three">${select('Curvatura','curve',['J','B','C','CC','D','L','M'],draft.curve)}${select('Espessura (mm)','thick',['0.05','0.07','0.10','0.15'],draft.thick)}${field('Cola','glue',draft.glue)}${field('Umidade (%)','humidity',draft.humidity,'number','min="0" max="100"')}${field('Temperatura (°C)','temp',draft.temp,'number','step=".1" min="-20" max="70"')}${select('Retenção','stars',[1,2,3,4,5].map(n=>[n,'★'.repeat(n)]),draft.stars)}</div>
 <div class="two">${['before','after'].map((k,i)=>`<label>Foto ${i?'depois':'antes'}<input type="file" accept="image/*" data-photo="${k}"><img alt="" ${draft[k]?`src="${draft[k]}"`:'hidden'}></label>`).join('')}</div>
 <div id="compare">${compare()}</div>
 </fieldset>
 <fieldset class="stack" id="browBlock" ${mode==='lash'?'hidden disabled':''}><h3>Design de sobrancelhas</h3><small>Toque em I, A ou C no mapa para ajustar as medidas.</small>${browFields()}</fieldset>
 <div class="row map-actions"><button class="primary">Salvar mapa</button><button type="button" data-do="savePresetAsk" ${mode==='brow'?'hidden':''}>Salvar como meu preset</button><button type="button" data-do="mapCard">Baixar Cartão do Mapa (PNG)</button></div></form>
 </div>`
}
function eyes(){return gaze(draft.z)+pad(draft.z,true)}
function refresh(){
 $('#style').textContent=draft.style
 $('#eyes').innerHTML=eyes()
 document.querySelectorAll('[data-do=preset]').forEach(b=>b.classList.toggle('active',b.dataset.id===draft.style))
 draft.z.forEach((n,i)=>$('[name=z'+i+']').value=n)
 for(const k of ['curve','thick'])if(draft[k])$('[data-form=saveMap] [name='+k+']').value=draft[k]
}
let clientQuery='',cardQuery='',cardFilter='total',focusProfile=false
const labels={total:'Todas',ready:'Prêmio pronto',progress:'Em andamento',empty:'Sem selos'}
const configure=(text='Configurar cartão')=>`<button data-do="loyaltySettings">${text}</button>`
const clientCount=n=>n===1?'1 cliente':n+' clientes'
function metrics(t,enabled){
 const metric=(key,title,value,hint,highlight=false)=>`<div class="panel ${highlight?'highlight':''}" data-stat="${key}"><b>${title}</b><strong>${value}</strong><small>${hint}</small></div>`
 return `<div class="three stats client-stats">
 ${metric('total','Total de clientes',t.total,t.total===1?'cadastrada':'cadastradas')}
 ${metric('withStamps','Com selos',enabled?t.withStamps+' de '+t.total:'Desligado',enabled?t.stamps+(t.stamps===1?' selo':' selos'):'')}
 ${metric('ready','Prêmios prontos',enabled?t.ready:'—',t.redemptions+(t.redemptions===1?' resgate':' resgates'),enabled&&t.ready>0)}
 </div>`
}
function profileList(db){
 const p=db.studio.loyaltyConfig,list=db.clients.filter(c=>matchesClient(c,clientQuery))
 return `<b aria-live="polite">${clientQuery.trim()?list.length+' de ':''}${clientCount(db.clients.length)}</b>
 ${list.map(c=>`<button data-do="profile" class="${selected===c.id?'chosen':''}" data-id="${esc(c.id)}">
 <span class="avatar">${esc(c.name[0])}</span><span>${esc(c.name)}<small>${esc(c.phone)}</small>
 ${p.enabled?progress(c,p.goal,'list'):''}</span></button>`).join('')||'<small>Sem resultados</small>'}`
}
function cardList(db){
 const p=db.studio.loyaltyConfig
 const matched=db.clients.filter(c=>matchesClient(c,cardQuery))
 const t=loyaltySummary(matched,p.goal)
 const list=loyaltyList(matched,p.goal,'',cardFilter)
 return `<div class="row filters pass-filters">${Object.entries(labels).map(([key,label])=>`<button data-do="filterCards" data-id="${key}" aria-pressed="${key===cardFilter}" class="${key===cardFilter?'active':''}">${label} (${t[key]})</button>`).join('')}</div>
 <div class="pass-grid">${list.map(c=>clientCard(db,c,compose(db,'fidelidade',{client:c}),true)).join('')||`<p>${db.clients.length?'Nenhuma cliente nesta seleção.':'Cadastre sua primeira cliente para começar.'}</p>`}</div>
 <small>Na prévia local, o link mostra o saldo no momento da cópia. Reenvie após atualizar os selos.</small>`
}
function cardPanel(db){
 const p=db.studio.loyaltyConfig
 if(!p.enabled)return `<section class="panel stack"><h2>Cartão fidelidade desligado</h2><p>Os selos e resgates já registrados ficam guardados.</p>${configure('Ativar cartão fidelidade agora')}</section>`
 return `<section class="stack loyalty-panel">
 <div class="panel program row spread"><div><span class="kicker">Meta de ${p.goal} selos</span><h2>${esc(p.reward)}</h2>
 <small>${esc(p.rule?.replace(/\.$/,''))}${p.rule?' · ':''}${p.auto?'Soma automática':'Soma manual'}</small></div>${configure()}</div>
 <input type="search" id="searchCards" aria-label="Buscar cartões" placeholder="Buscar por nome ou WhatsApp" value="${esc(cardQuery)}">
 <div id="cardResults" class="stack">${cardList(db)}</div></section>`
}
export function clientView({db,find,showCards}){
 const c=find(selected)||db.clients[0],p=db.studio.loyaltyConfig
 selected=c?.id
 const t=loyaltySummary(db.clients,p.goal)
 if(!showCards&&focusProfile){
  focusProfile=false
  requestAnimationFrame(()=>$('.profiles>.stack:last-child')?.scrollIntoView({block:'start'}))
 }
 const badge=p.enabled&&(t.ready||t.withStamps)
 return `<div class="row spread clients-title"><h1>Clientes</h1><div class="row">${configure()}<button data-do="newClient" class="primary">＋ Nova cliente</button></div></div>
 ${metrics(t,p.enabled)}
 <div class="subtabs client-tabs" role="tablist" aria-label="Gestão de clientes">
 <button role="tab" aria-selected="${!showCards}" data-do="clientTab" data-id="clientes" class="${showCards?'':'active'}">Fichas e Mapas</button>
 <button role="tab" aria-selected="${showCards}" data-do="clientTab" data-id="fidelidade" class="${showCards?'active':''}">Cartões Fidelidade${badge?` <span class="badge" aria-label="${badge} ${t.ready?'com prêmio':'com selos'}">${badge}</span>`:''}</button></div>
 ${showCards?cardPanel(db):`<div class="profiles"><section class="panel stack"><input type="search" id="search" aria-label="Buscar clientes" placeholder="Nome ou WhatsApp" value="${esc(clientQuery)}"><div id="profileList" class="stack">${profileList(db)}</div></section>${c?profile(c,db):'<p>Cadastre a primeira cliente para montar o mapa.</p>'}</div>`}`
}
function loyaltySettings(p){
 const toggle=(key,title)=>`<label class="switch"><input type="checkbox" role="switch" name="${key}" ${p[key]?'checked':''}><span></span>${title}</label>`
 modal('Configurar Cartão Fidelidade',`<form data-form="saveLoyalty" class="stack">
 ${toggle('enabled','Ativar cartão fidelidade')}
 ${select('Meta de selos','goal',[5,6,8,10].map(n=>[n,n+' selos']),p.goal)}
 ${field('Nome do prêmio','reward',p.reward)}
 ${field('Regra ou validade','rule',p.rule)}
 ${toggle('auto','+1 selo automático ao concluir atendimento')}
 <small>Alterar a meta ou desativar o programa mantém os selos e resgates já registrados.</small>
 <button class="primary">Salvar cartão</button></form>`)
}
export function clientActions({find,save,render}){
 const ctx=arguments[0]
 const current=()=>find(selected)
 function edit(c={}){
  modal(c.id?'Editar cliente':'Nova cliente',`<form class="stack" data-form="saveClient" data-id="${c.id||''}">${field('Nome','name',c.name,'text','required')}${phoneField(c.phone)}${field('Nascimento','birthday',c.birthday,'date',`max="${day()}"`)}${field('Alergias e observações','note',c.note)}<button class="primary">Salvar cliente</button></form>`)
 }
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.closest('[data-form=saveMap]')&&lashKeys.includes(el.name))draft[el.name]=el.name==='stars'?Number(el.value):el.value
  if(el.closest('#browFields')){
   if(el.name==='arch')setArc(el.value)
   else{
    brow[el.name]=el.type==='number'&&el.value!==''?Number(el.value):el.value
    $('#browDiagram').innerHTML=browSVG(brow)
   }
  }
  if(el.id==='search'){clientQuery=el.value;$('#profileList').innerHTML=profileList(ctx.db)}
  if(el.id==='searchCards'){cardQuery=el.value;$('#cardResults').innerHTML=cardList(ctx.db)}
  if(e.target.matches('[data-compare]'))e.target.parentElement.style.setProperty('--pos',e.target.value+'%')
 })
 document.addEventListener('change',async e=>{
  let el=e.target
  if(el.closest('.zones')){draft.z[+el.name.slice(1)]=+el.value;draft.style='Personalizado';refresh()}
  if(el.closest('#advisor')){consult[el.name]=el.value;$('#advice').innerHTML=adviceCard()}
  if(el.closest('[data-form=saveMap]')&&['curve','thick'].includes(el.name))draft[el.name]=el.value
  if(el.dataset.photo&&el.files[0]){
   const btn=$('[data-form=saveMap] .primary');btn.disabled=true
   try{let url=await resize(el.files[0]);if(el.isConnected){draft[el.dataset.photo]=url;el.nextElementSibling.src=url;el.nextElementSibling.hidden=false;$('#compare').innerHTML=compare()}}catch{toast('Escolha uma foto válida.',true)}finally{btn.disabled=false}
  }
 })
 function setArc(arch){
  Object.assign(brow,browPreset(arch))
  $('#browFields').outerHTML=browFields()
  $('#browDiagram').innerHTML=browSVG(brow)
 }
 function point(e){
  const b=e.target.closest('[data-point]')
  if(!b)return
  if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return
  e.preventDefault()
  const el=$('#browFields [name='+b.dataset.point+']')
  el.focus();el.select()
 }
 document.addEventListener('click',point)
 document.addEventListener('keydown',point)
 function zone(e){
  let g=e.target.closest('[data-zone]');if(!g||!g.closest('#eyes'))return
  let i=+g.dataset.zone;draft.z[i]=draft.z[i]===16?7:draft.z[i]+1;draft.style='Personalizado';refresh()
  if(e.type==='keydown')$('[data-zone="'+i+'"]').focus()
 }
 document.addEventListener('click',zone)
 document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('[data-zone]')){e.preventDefault();zone(e)}})
 return {
  mapMode:id=>{mode=id;render();$('[data-form=saveMap]').scrollIntoView({block:'start'})},
  browPreset:setArc,
  clientTab:id=>{location.hash=id},
  viewProfile:(_,button)=>{
   selected=button.dataset.client;clientQuery='';focusProfile=true;location.hash='clientes'
  },
  filterCards:id=>{
   cardFilter=id
   $('#cardResults').innerHTML=cardList(ctx.db)
   $('.pass-filters [aria-pressed=true]').focus({preventScroll:true})
  },
  loyaltySettings:()=>loyaltySettings(ctx.db.studio.loyaltyConfig),
  saveLoyalty:(v,f)=>save(d=>{
   const enabled=f.elements.enabled.checked,goal=Number(v.goal),reward=v.reward.trim()
   if(enabled&&!reward)throw Error('Informe o nome do prêmio.')
   if(![5,6,8,10].includes(goal))throw Error('Escolha a meta de selos.')
   d.studio.loyaltyConfig={...d.studio.loyaltyConfig,enabled,goal,reward,rule:v.rule.trim(),auto:f.elements.auto.checked}
  },'Cartão atualizado'),
  stamp:async(id,button)=>{
   const client=button.dataset.client
   await save(d=>stampClient(d,client,id==='redeem'?id:Number(id)),id==='redeem'?'Prêmio resgatado':'Selos atualizados')
   if(ctx.showCards){
    const card=[...document.querySelectorAll('[data-card]')].find(el=>el.dataset.card===client)
    ;(card||$('.pass-filters')).scrollIntoView({block:'nearest'})
   }
  },
  profile:id=>{selected=id;render();$('.profiles>.stack:last-child').scrollIntoView({block:'start'})},
  newClient:()=>{clientQuery=cardQuery='';cardFilter='total';edit()},editClient:()=>edit(current()),
  saveClient:(v,f)=>save(d=>{
   if(!v.name.trim()||d.clients.some(c=>c.phone===v.phone&&c.id!==f.dataset.id))throw Error('Confira o nome ou o WhatsApp já cadastrado.')
   const c=d.clients.find(c=>c.id===f.dataset.id)
   if(c)Object.assign(c,v);else d.clients.push({...v,id:selected=crypto.randomUUID(),maps:[]})
  }),
  history:()=>{
   const c=current()
   const list=[
    ...ctx.db.events.filter(e=>e.client===selected).map(e=>[e.date,[e.service.name,e.status,e.time]]),
    ...c.maps.map(m=>[m.date,[m.style,m.z.join('/')+' mm',m.curve,m.thick,m.glue,...[ ['humidity','%'],['temp',' °C'],['stars','/5'] ].map(([k,u])=>m[k]!=null&&m[k]!==''?m[k]+u:'')],[m.before,m.after]]),
    ...browHistory(c).map(b=>[b.date,['Sobrancelha',b.technique,b.arch,b.apex!=null?'I/A/C '+[b.start,b.apex,b.tail].join('/')+' mm':'',b.width&&b.width+' mm',b.symmetry!=null?'Simetria '+b.symmetry+' mm':'',b.tone,b.undertone,b.brand,b.minutes&&b.minutes+' min',b.face,b.notes]]),
    ...(c.redemptions||[]).map(r=>[r.date,['Resgate',r.reward]])
   ]
   modal('Histórico',`<div class="stack">${list.sort(([a],[b])=>(b||'').localeCompare(a||'')).map(([d,parts,imgs=[]])=>`<div class="line"><small>${d&&Number.isFinite(Date.parse(d))?date(d):'Sem data'}</small>${parts.filter(Boolean).map(esc).join(' · ')}${imgs.filter(Boolean).map(src=>`<img width="120" src="${esc(src)}" alt="Registro">`).join('')}</div>`).join('')||'Sem registros'}</div>`)
  },
  preset:style=>{
   const p=presets[style]?{z:presets[style]}:mine(ctx.db).find(x=>x.name===style)
   if(!p)return
   draft.style=style;draft.z=[...p.z];if(p.curve)draft.curve=p.curve;if(p.thick)draft.thick=p.thick;refresh()
  },
  applyAdvice:()=>{
   const r=advise(consult.shape,consult.goal)
   Object.assign(draft,{style:r.style,z:[...r.z],curve:r.curve,thick:r.thick,shape:r.shape,goal:r.goal});refresh()
   $('[data-form=saveMap]').scrollIntoView({block:'start',behavior:'smooth'})
   toast('Recomendação aplicada no mapa. Confira e salve.')
  },
  savePresetAsk:()=>{
   const f=$('[data-form=saveMap]')
   pending={z:[...draft.z],curve:f.curve.value,thick:f.thick.value}
   const list=mine(ctx.db)
   modal('Salvar como meu preset',`<form class="stack" data-form="savePreset">${field('Nome do preset','name','','text','required maxlength="24" placeholder="Ex.: Volume da Helena"')}<p>Guarda as 5 zonas (${pending.z.join(' · ')} mm), curvatura ${esc(pending.curve)} e espessura ${esc(pending.thick)}.</p><button class="primary">Salvar preset</button></form>${list.length?`<hr><h3>Meus presets</h3><div class="stack">${list.map(p=>`<div class="line row spread"><span><b>★ ${esc(p.name)}</b><small>${p.z.join(' · ')} mm · ${esc(p.curve||'')} · ${esc(p.thick||'')}</small></span><button data-do="removePreset" data-id="${esc(p.name)}">Remover</button></div>`).join('')}</div>`:''}`)
  },
  savePreset:v=>save(d=>{
   const name=v.name.trim()
   if(!name||presets[name]||name==='Personalizado')throw Error('Escolha um nome diferente dos efeitos prontos.')
   d.customPresets=(d.customPresets||[]).filter(p=>p.name!==name)
   d.customPresets.push({name,...pending})
   draft.style=name
  },'Preset salvo no seu estúdio'),
  removePreset:name=>save(d=>{d.customPresets=(d.customPresets||[]).filter(p=>p.name!==name)},'Preset removido'),
  mapCard:async()=>{
   const c=current(),f=$('[data-form=saveMap]'),m=lashRecord()
   if(!f.reportValidity())return
   try{await Promise.all([document.fonts.load('700 40px Cormorant'),document.fonts.load('700 20px Jakarta')])}catch{/* Usa fontes do sistema. */}
   const cv=document.createElement('canvas');cv.width=1080;cv.height=1350
   drawCard(cv.getContext('2d'),{mode,brow:mode==='lash'?null:brow,studio:ctx.db.studio.name,client:c.name,date:new Date().toLocaleDateString('pt-BR'),style:m.style,curve:m.curve,thick:m.thick,glue:m.glue,stars:+m.stars,shape:m.shape,z:m.z.map(Number),footer:'Ficha técnica · '+B.brandName})
   cv.toBlob(b=>{if(b){download(b,'mapa-'+(slugify(c.name)||'cliente')+'.png');toast('Cartão do mapa gerado')}else toast('Não foi possível gerar o PNG.',true)},'image/png')
  },
  saveMap:()=>save(d=>{
   const c=d.clients.find(c=>c.id===selected)
   c.lastMapMode=mode
   if(mode!=='brow')c.maps.push(lashRecord())
   if(mode!=='lash'){
    c.brows=[...browHistory(c),{...brow,date:day()}]
    c.brow=c.brows.at(-1)
   }
  },'Mapa registrado no histórico'),
  intake:()=>{
   const a=current().intake||{}
   modal('Anamnese digital',`<form class="stack" data-form="saveIntake"><div class="two">${questions.map((q,i)=>select(q,'q'+i,['Não informado','Sim','Não'],a['q'+i])).join('')}</div>${field('Detalhes e medicamentos','details',a.details)}<p>Confirmo as informações acima. Assine com o dedo ou o mouse após preencher. Alterar respostas limpa a assinatura.</p><canvas width="960" height="216" aria-label="Assinatura"></canvas><button type="button" data-do="clearInk">Limpar assinatura</button><button class="primary">Salvar anamnese</button><button value="print">Salvar e abrir prévia A4</button></form>`)
   ink=signature($('canvas'),a.signature)
   $('form[data-form=saveIntake]').addEventListener('input',()=>ink.clear())
  },
  clearInk:()=>ink.clear(),
  saveIntake:async(v,f)=>{
   const print=f.printAfter
   await save(d=>d.clients.find(c=>c.id===selected).intake={...v,date:day(),signature:ink.value()})
   if(print)preview(ctx,'intake',current())
  },
  sheet:()=>preview(ctx,'intake',current())
 }
}
document.addEventListener('submit',e=>{e.target.printAfter=e.submitter?.value==='print'},true)
