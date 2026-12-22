import {$,esc,modal,icon} from './ui-utils.js'

export const questions=['Alergia a cianoacrilato ou látex?','Usa lentes de contato?','Gestante ou lactante?','Sensibilidade ou irritação ocular?','Blefarite ou cirurgia ocular recente?','Usa medicamentos?','Reação anterior à extensão?','Outra alergia ou condição relevante?']

export function preview(ctx,key,client){
 if(key!=='intake'||!client)return
 const s=ctx.db.studio, a=client.intake
 if(!a)return modal('Anamnese digital','<p>Preencha a anamnese da cliente antes de imprimir.</p><br><button class="primary" data-do="intake">Preencher agora</button>')
 const details=[s.name,s.pro,s.insta,s.phone].filter(Boolean).map(esc).join(' · ')
 modal('Anamnese digital',`<article class="intake stack">
 <b>${details}</b>
 <h3>${esc(client.name)} · ${esc(client.phone)}</h3>
 <p>Registro de ${esc(a.date.split('-').reverse().join('/'))}${client.birthday?' · Nascimento em '+esc(client.birthday.split('-').reverse().join('/')):''}</p>
 ${questions.map((q,i)=>`<div class="line row spread"><span>${q}</span><b>${esc(a['q'+i]||'Não informado')}</b></div>`).join('')}
 <p>Detalhes e medicamentos · ${esc(a.details||'Não informado')}</p>
 <p>Observações · ${esc(client.note||'Sem observações')}</p>
 <div>Confirmo as informações acima.${a.signature?.startsWith('data:image/png;base64,')?`<img src="${esc(a.signature)}" alt="Assinatura de ${esc(client.name)}">`:'<p>Assinatura não registrada</p>'}</div>
 </article><button class="primary" data-do="printIntake">Imprimir A4 / Salvar PDF</button>`)
}

export function samples(studio){
 return [
 ['Caderno de Treino','capa-kit-lash','Pratique direção, isolamento e montagem de fans no seu ritmo.'],
 ['Atlas de Mappings','mapping-boneca','Compare efeitos e encontre referências para cada formato de olho.'],
 ['Kit Sobrancelhas & Fichas','mapping-gatinho','Organize as informações de cada cliente e acompanhe os atendimentos.'],
 ['Guias & Scripts','mapping-fox','Consulte os guias e adapte as mensagens de confirmação e retorno.']
 ].map(([title,file,summary])=>[title,`<img src="${new URL('../assets/fichas/'+file+'.png',import.meta.url)}" loading="lazy" decoding="async" alt="">`,summary])
}

const catalog=new URL('../../materiais/catalogo.json',import.meta.url)
const categories=['Todas','Lash Design','Sobrancelhas','Estúdio & Fichas','Guias & Scripts','50 Fichas de Treino']
const waiting='Catálogo sendo finalizado pelo especialista de materiais'
let category=0

function card(item,s){
 const path=item?.arquivo||item?.file||item?.url||item?.href||item?.path
 const title=item?.titulo||item?.title||item?.nome||item?.name
 if(!path||!title)return
 let url
 try{url=new URL(String(path).replace(/^(?:\.\.\/|\.\/)?materiais\//,''),catalog)}catch{return}
 if(url.origin!==catalog.origin||!url.pathname.startsWith(new URL('.',catalog).pathname)||url.username||url.password)return
 for(const [k,v] of Object.entries({studio:s.name,pro:s.pro,insta:s.insta,phone:s.phone,pix:s.pix}))url.searchParams.set(k,v||'')
 const open=esc(url.href)
 url.searchParams.set('print','1')
 const name=String(item.categoria||item.category||'')
 const group=/brow|sobrancelha/i.test(name)?2:/guia|script/i.test(name)?4:/est[uú]dio|studio|ficha/i.test(name)?3:1
 const cover=/^preview-prints\/[\w-]+\.(png|jpg|webp)$/i.test(item.previewImage)?`<img decoding="async" alt="" src="${esc(new URL(item.previewImage,catalog).href)}">`:''
 const pages=Number.isInteger(item.pages)?`<small>${item.pages} pág.</small>`:''
 return {group,html:`<article class="panel stack"><div class="row spread"><small class="kicker">${categories[group]}</small>${pages}</div>
 <div class="material-title">${cover}<h2>${esc(title)}</h2></div>
 <p>${esc(item.subtitle||item.descricao||item.description||item.resumo)}</p>
 <div class="row"><a class="btn primary" target="_blank" rel="noreferrer" href="${open}">Abrir / Prévia ↗</a>
 <a class="btn" target="_blank" rel="noreferrer" href="${esc(url.href)}">Imprimir A4</a></div></article>`}
}

export function trainingCard(item,studio){
 if(!/^T(0[1-9]|[1-4]\d|50)$/.test(item?.code)||!item.file)return ''
 let url
 try{url=new URL(item.file.replace(/^(?:\.\.\/|\.\/)?materiais\//,''),catalog)}catch{return ''}
 if(url.origin!==catalog.origin||!url.pathname.startsWith(new URL('.',catalog).pathname)||url.username||url.password)return ''
 url.search=new URLSearchParams({ficha:item.code,studio:studio.name,pro:studio.pro||''})
 const open=esc(url.href)
 url.searchParams.set('print','1')
 return `<article class="panel stack"><span class="kicker">${esc(item.code)} · ${esc(item.level)}</span>
 <h2>${esc(item.title)}</h2><small>${esc(item.module)}</small><p>${esc(item.summary)}</p>
 <div class="row"><a class="btn primary" href="${open}" rel="noreferrer" target="_blank">Abrir ficha ↗</a><a class="btn" href="${esc(url.href)}" rel="noreferrer" target="_blank">Imprimir A4</a></div></article>`
}
async function training(){
 try{
  const res=await fetch(new URL('../../materiais/fichas-treino-50.json',import.meta.url),{cache:'no-store'})
  if(res.ok&&res.status!==204){
   const data=await res.json()
   if(Array.isArray(data.modules)&&Array.isArray(data.items))return data
  }
 }catch{}
 return {modules:[],items:[]}
}
function showTraining(el,data,studio){
 const tools=$('#trainingTools')
 tools.hidden=false
 tools.innerHTML=`<input type="search" aria-label="Buscar ficha" placeholder="Buscar por código, nome ou técnica"><div class="row filters">${[{id:'',name:'Todos'},...data.modules].map(m=>`<button data-module="${esc(m.id)}">${esc(m.name)}</button>`).join('')}</div>`
 let module=''
 const clean=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function draw(){
  const q=clean($('input',tools).value.trim())
  tools.querySelectorAll('[data-module]').forEach(b=>b.classList.toggle('active',b.dataset.module===module))
  el.innerHTML=data.items.filter(i=>(!module||String(i.moduleId)===module)&&clean([i.code,i.title,i.level,i.module,i.summary].join(' ')).includes(q)).map(i=>trainingCard(i,studio)).join('')||
   (data.items.length?'Nenhuma ficha encontrada.':'<div>Fichas em preparação ou sem conexão. <button data-do="reloadCatalog">Atualizar catálogo</button></div>')
 }
 tools.oninput=draw
 tools.onclick=e=>{if('module' in e.target.dataset){module=e.target.dataset.module;draw()}}
 draw()
}
async function load(ctx){
 const el=$('#materials')
 if(!el)return
 const extra=training()
 let data=[]
 try{
  const response=await fetch(catalog,{cache:'no-store'})
  if(response.ok&&response.status!==204){
   const json=await response.json()
   const list=Array.isArray(json)?json:json?.items||json?.itens||json?.materiais||json?.produtos
   if(Array.isArray(list))data=list.map(item=>card(item,ctx.db.studio)).filter(Boolean)
  }
 }catch{/* O catálogo é opcional e pode ficar indisponível offline. */}
 const fichas=await extra
 if(!el.isConnected)return
 if(category===5)return showTraining(el,fichas,ctx.db.studio)
 const visible=data.filter(c=>!category||c.group===category)
 el.innerHTML=visible.map(c=>c.html).join('')||`<section class="shelf"><div class="stack"><span class="kicker">${categories[category]} · ${esc(ctx.db.studio.name)}</span>
 <h2>${data.length?'Nenhum material nesta categoria':waiting}</h2>
 <div><button data-do="reloadCatalog">Atualizar catálogo</button></div></div></section>`
}

export function library(ctx){
 queueMicrotask(()=>load(ctx))
 return `<div class="row spread"><h1>Fichas e materiais</h1><button data-do="config">Personalizar estúdio</button></div>
 <div class="row filters">${categories.map((c,i)=>`<button class="${category===i?'active':''}" aria-pressed="${category===i}" data-do="category" data-id="${i}">${c}</button>`).join('')}</div>
 <div id="trainingTools" class="stack" hidden></div><div id="materials" class="lib" aria-live="polite">Buscando materiais…</div>
 <a class="panel row spread intakeLink" href="#clientes"><div class="row">${icon(2)}<div><h3>Anamnese digital</h3><small>Selecione uma cliente para preencher, assinar ou imprimir.</small></div></div>Clientes →</a>`
}

export function materialActions(ctx){
 window.addEventListener('beforeprint',()=>{
  const article=$('dialog[open] .intake')
  if(article)$('#paper').replaceChildren($('dialog h2').cloneNode(true),article.cloneNode(true))
 })
 window.addEventListener('afterprint',()=>$('#paper').replaceChildren())
 return {
  category:id=>{category=Number(id);ctx.render()},
  reloadCatalog:()=>load(ctx),
  printIntake:async()=>{
   const article=$('dialog[open] .intake')
   if(!article)return
   const img=$('img',article)
   if(img)await img.decode()
   if(article.isConnected&&article.closest('dialog[open]'))window.print()
  }
 }
}
