import {studioTools,openHours,editTool,estimate} from './studio-tools.js'
import {editor,identity,editDraft,bindEditor,refreshDepositGuides} from './model-editor.js'
import {gallery,checkCatalog,visible,handleFallback} from './catalog.js'
import {rpc} from './supabase-client.js'
import {$,esc,money,wa,digits,field,values,toast,slugify,download} from './ui-utils.js'
import {resize} from './signature-pad.js'
import {qrSvg,drawQr} from './qr.js'
export {slugify}

export const themes=[
 {id:'porcelana',name:'Porcelana Rosé',bg:'#F8F6F8',surface:'#FFFFFF',subtle:'#F3EAE2',text:'#1E1917',muted:'#6B5B53',accent:'#9F5647',border:'#E6D8CC'},
 {id:'nude',name:'Nude Minimal',bg:'#F7F3EE',surface:'#FFFFFF',subtle:'#EDE5DC',text:'#2A2420',muted:'#6E625A',accent:'#82634F',border:'#E3D9CF'},
 {id:'expresso',name:'Expresso Luxo',bg:'#1E1917',surface:'#2A2320',subtle:'#352C28',text:'#F5ECE4',muted:'#CDBBAE',accent:'#C69C6D',border:'#4A3D37'},
 {id:'lavanda',name:'Lavanda Boutique',bg:'#F7F4FA',surface:'#FFFFFF',subtle:'#ECE5F3',text:'#241E2B',muted:'#6A6075',accent:'#6E5486',border:'#E0D7EA'},
 {id:'oliva',name:'Oliva & Linho',bg:'#F5F3EC',surface:'#FFFFFF',subtle:'#E9E6D9',text:'#22241B',muted:'#5F6257',accent:'#5E6B43',border:'#DCD8C8'}
]
export const blockKeys=[['cover','Capa'],['bio','Bio'],['prices','Preços'],['gallery','Galeria'],['rules','Regras'],['whatsapp','Botão WhatsApp direto']]
const fallback=['mapping-boneca','mapping-gatinho','mapping-fox','mapping-natural']
const art=n=>new URL('../assets/fichas/'+n+'.png',import.meta.url).href
const lum=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
export const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}
export const onColor=hex=>contrast(hex,'#FFFFFF')>=contrast(hex,'#1E1917')?'#FFFFFF':'#1E1917'
const isHex=h=>/^#[0-9a-f]{6}$/i.test(h||'')

export function defaultSite(studio={}){
 return {slug:slugify(studio.name)||'meu-estudio',theme:'porcelana',accent:themes[0].accent,button:'round',font:'editorial',
  title:'Seu olhar, do seu jeito',bio:'Extensão de cílios com mapping personalizado para o seu formato de olho. Escolha o serviço e reserve o melhor horário.',
  cta:'Agendar meu horário',rules:['Tolerância de 10 minutos para atrasos.','Remarcações com 24 horas de antecedência.','Venha sem maquiagem nos olhos.'],
  avatar:'',cover:'',gallery:[],blocks:{cover:true,bio:true,prices:true,gallery:false,rules:true,whatsapp:true}}
}
export function siteOf(db){
 const d=defaultSite(db.studio),s=db.site||{}
 return {...d,...s,blocks:{...d.blocks,...s.blocks},rules:Array.isArray(s.rules)?s.rules:d.rules,gallery:Array.isArray(s.gallery)?s.gallery.slice(0,4):[],slug:slugify(s.slug)||d.slug,accent:isHex(s.accent)?s.accent:(themes.find(t=>t.id===s.theme)||themes[0]).accent}
}
export function siteLink(db,base=globalThis.location?.href||'http://localhost/app/'){return new URL('../agendar/?estudio='+siteOf(db).slug,base).href}
export const findStudio=(db,slug)=>!slug||slugify(slug)===siteOf(db).slug?db:null
export function siteStyle(site){
 const t=themes.find(x=>x.id===site.theme)||themes[0],a=isHex(site.accent)?site.accent:t.accent
 return `--bg-page:${t.bg};--bg-surface:${t.surface};--bg-subtle:${t.subtle};--text-main:${t.text};--text-muted:${t.muted};--border:${t.border};--accent:${a};--accent-hover:${a};--on-accent:${onColor(a)};--accent-ink:${contrast(a,t.bg)>=4.5?a:t.text};--s-radius:${{round:'14px',pill:'999px',square:'2px'}[site.button]||'14px'};--s-head:${site.font==='moderna'?'Jakarta,sans-serif':'Cormorant,Georgia,serif'};--s-head-weight:${site.font==='moderna'?700:600};--s-head-track:${site.font==='moderna'?'-.04em':'-.02em'}`
}
// Topo do mini-site, igual na página pública e na prévia do app.
export function siteTop(db,site,{preview=false}={}){
 const s=db.studio,b=site.blocks,tag=preview?'span':'a'
 const cover=b.cover?`<div class="s-cover"><img src="${esc(site.cover||art('mapping-natural'))}" alt=""></div>`:''
 const avatar=`<div class="s-avatar">${site.avatar?`<img src="${esc(site.avatar)}" alt="">`:`<span>${esc((s.name||'E').trim()[0]||'E')}</span>`}</div>`
 const whats=b.whatsapp&&digits(s.phone||'')?(preview?'<span class="btn green">WhatsApp ↗</span>':wa(s.phone,'Oi! Vim pelo seu site e quero tirar uma dúvida.','Falar no WhatsApp')):''
 const photos=(site.gallery.length?site.gallery:fallback.map(art)).slice(0,4)
 return `<header class="s-hero ${b.cover?'with-cover':''}">${cover}${avatar}<div class="s-id"><h1>${esc(s.name)}</h1><small>${esc([s.pro,s.insta].filter(Boolean).join(' · ')||'Agendamento online')}</small>${s.address?`<p>${esc(s.address)}</p>`:''}</div></header>
 <section class="s-intro">${site.title?`<h2 class="s-title">${esc(site.title)}</h2>`:''}${b.bio&&site.bio?`<p>${esc(site.bio)}</p>`:''}<div class="s-actions"><${tag} class="btn primary" ${preview?'':'href="#reservar"'}>${esc(site.cta||'Agendar')}</${tag}>${whats}</div></section>
 ${b.gallery?`<section class="s-gallery" aria-label="Galeria">${photos.map(src=>`<img src="${esc(src)}" alt="" decoding="async">`).join('')}</section>`:''}
 ${b.rules&&site.rules.length?`<section class="s-rules"><h2>Antes de agendar</h2><ul>${site.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></section>`:''}`
}
export function sitePreview(db,site){
 return `<div class="site" style="${siteStyle(site)}">${siteTop(db,site,{preview:true})}<section class="s-book"><h2><span>01</span>Escolha o serviço</h2><div class="work-list">${gallery(db.services,site.blocks.prices,"",visible(db.services)[0]?.id,true)}</div>
 <h2><span>02</span>Dia e horário</h2><div class="slots">${['09:00','10:30','14:00','16:30'].map((t,i)=>`<span class="${i===1?'chosen':''}">${t}</span>`).join('')}</div><span class="btn primary">Confirmar agendamento</span><small class="s-foot">Prévia · horários ilustrativos</small></section></div>`
}

let sd,sdRev,draft
const radios=(label,name,list,v)=>`<fieldset class="chips-field"><legend>${label}</legend><div class="row">${list.map(([k,l])=>`<label class="chip"><input type="radio" name="${name}" value="${k}" ${k===v?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>`
const one=(k,label)=>`<div class="stack upload"><label>${label}<input type="file" accept="image/*" data-upload="${k}"></label>${sd[k]?`<div class="thumb"><img src="${esc(sd[k])}" alt=""><button type="button" aria-label="Remover foto" data-do="removeImg" data-id="${k}">×</button></div>`:''}</div>`
const thumbs=()=>sd.gallery.map((src,i)=>`<div class="thumb"><img src="${esc(src)}" alt=""><button type="button" aria-label="Remover foto ${i+1}" data-do="removeImg" data-id="g${i}">×</button></div>`).join('')||'<small>Sem fotos: com a galeria ligada, o site mostra fotos editoriais de exemplo.</small>'
export function siteView({db,account}){
 queueMicrotask(()=>estimate(draft))
 if(!sd||sdRev!==db.rev){sd=structuredClone(siteOf(db));sdRev=db.rev;draft=structuredClone({services:db.services,studio:db.studio})}
 const link=db.publication?.url||siteLink({...db,site:sd})
 return `<div class="row spread"><div><h1>Meu Site</h1></div><a class="btn primary" id="openSite" href="${esc(link)}" target="_blank" rel="noreferrer">Abrir meu site ↗</a></div>
 <section class="panel linkcard"><div class="stack"><h2>${db.publication?'Link publicado':'Prévia do link'}</h2><label>Nome do link<span class="slug"><span>/agendar/?estudio=</span><input name="slug" form="siteForm" value="${esc(sd.slug)}" maxlength="40" required autocomplete="off" spellcheck="false" autocapitalize="none"></span></label>
 <code id="siteUrl">${esc(link)}</code><div class="row"><button type="button" data-copy="${esc(link)}" id="copyLink">Copiar link</button><button form="siteForm" class="dark">Salvar link</button></div><small>Letras minúsculas, números e hífen. ${db.publication?'Publique novamente para atualizar o link online.':'Nesta prévia, o site abre no mesmo navegador em que foi configurado.'}</small>${account?.activePlan?'<button type="button" data-do="publishCatalog">Publicar catálogo online</button>':""}${db.publication?.url?'<a href="'+esc(db.publication.url)+'" target="_blank" rel="noopener">Última versão publicada ↗</a>':""}</div>
 <div class="qrbox"><div id="qr">${qrSvg(link)}</div><button type="button" data-do="qrDownload">Baixar QR Code</button></div></section>
 <div class="seg"><button type="button" data-do="siteMode" data-id="edit" class="on">Editar</button><button type="button" data-do="siteMode" data-id="view">Ver prévia</button></div>
 <div class="builder" id="builder"><form class="stack" id="siteForm" data-form="saveSite">
 ${editor(draft.services,draft.studio)}${identity(draft.studio)}${studioTools(draft)}
 <section class="panel stack"><h2>1 · Estilo pronto</h2><div class="themes">${themes.map(t=>`<label class="theme"><input type="radio" name="theme" value="${t.id}" ${sd.theme===t.id?'checked':''}><span class="sw" style="background:${t.bg};border-color:${t.border}"><i style="background:${t.accent}"></i><i style="background:${t.text}"></i></span><b>${t.name}</b></label>`).join('')}</div></section>
 <section class="panel stack"><h2>2 · Cor, botões e fonte</h2><div class="two"><label>Cor de destaque<input type="color" name="accent" value="${sd.accent}"></label>${radios('Fonte dos títulos','font',[['editorial','Editorial'],['moderna','Moderna']],sd.font)}</div>${radios('Formato dos botões','button',[['round','Arredondado'],['pill','Pílula'],['square','Editorial reto']],sd.button)}</section>
 <section class="panel stack"><h2>3 · Fotos</h2><div class="two">${one('avatar','Foto de perfil ou logo')}${one('cover','Foto de capa')}</div><label>Galeria · até 4 fotos<input type="file" accept="image/*" multiple data-upload="gallery"></label><div class="thumbs" id="thumbs">${thumbs()}</div></section>
 <section class="panel stack"><h2>4 · Textos</h2>${field('Título de boas-vindas','title',sd.title)}<label>Bio · sobre o estúdio<textarea name="bio" rows="3" maxlength="280">${esc(sd.bio)}</textarea></label>${field('Texto do botão principal','cta',sd.cta)}<label>Regras e políticas · uma por linha<textarea name="rules" rows="4" maxlength="600">${esc(sd.rules.join('\n'))}</textarea></label></section>
 <section class="panel stack"><h2>5 · Blocos visíveis</h2><div class="switches">${blockKeys.map(([k,l])=>`<label class="switch"><input type="checkbox" name="b_${k}" ${sd.blocks[k]?'checked':''}><span></span>${l}</label>`).join('')}</div></section>
 <div class="row sticky-actions"><button class="primary">Salvar meu site</button><button type="button" data-do="siteDefault">Restaurar estilo padrão</button></div></form>
 <div class="phone-wrap"><div class="phone-mock"><div class="phone-screen" id="sitePreview">${sitePreview(draft,sd)}</div></div><small>Prévia ao vivo</small></div></div>`
}
export function siteActions(ctx){
 handleFallback()
 const preview=id=>{
  const el=$('#sitePreview');if(!el)return
  estimate(draft)
  refreshDepositGuides(draft)
  el.innerHTML=sitePreview(draft,sd)
  const target=id&&[...el.querySelectorAll('[data-work]')].find(c=>c.dataset.work===id)
  if(target)el.scrollTop+=target.getBoundingClientRect().top-el.getBoundingClientRect().top-130
 }
 bindEditor(()=>draft,preview)
 document.addEventListener('click',e=>{
  const pctBtn=e.target.closest('#deposit [data-pct]')
  if(!pctBtn||!draft)return
  const pct=Number(pctBtn.dataset.pct)
  const cfg=draft.studio.depositConfig??={enabled:true,type:'percent',percent:50,receiver:draft.studio.name}
  cfg.type='percent';cfg.percent=pct
  const typeSel=$('#deposit [name=type]'),pctInput=$('#deposit [name=percent]')
  if(typeSel)typeSel.value='percent'
  if(pctInput)pctInput.value=String(pct)
  preview()
 })
 const link=()=>{
  const url=ctx.db.publication?.url||siteLink({...ctx.db,site:sd})
  $('#siteUrl').textContent=url;$('#copyLink').dataset.copy=url;$('#openSite').href=url;$('#qr').innerHTML=qrSvg(url)
 }
 function sync(id){
  const f=$('#siteForm');if(!f||!sd)return
  const v=values(f),before=sd.slug
  Object.assign(sd,{theme:v.theme,accent:v.accent,button:v.button,font:v.font,title:v.title.trim(),bio:v.bio.trim(),cta:v.cta.trim(),rules:v.rules.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,8)})
  sd.slug=slugify(v.slug)||sd.slug
  sd.blocks=Object.fromEntries(blockKeys.map(([k])=>[k,!!v['b_'+k]]))
  preview(id);if(sd.slug!==before)link()
 }
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.name==='slug'&&el.form?.id==='siteForm')el.value=el.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s_]+/g,'-').replace(/[^a-z0-9-]/g,'').replace(/-{2,}/g,'-')
  if(el.form?.id==='siteForm'&&!el.dataset.upload){editTool(el,draft);sync(editDraft(el,draft))}
 })
 document.addEventListener('change',async e=>{
  const el=e.target
  if(el.form?.id!=='siteForm'||el.closest('.model,#identity'))return
  if(el.name==='theme'){const t=themes.find(x=>x.id===el.value);el.form.accent.value=t.accent.toLowerCase()}
  if(el.dataset.upload&&el.files.length){
   const k=el.dataset.upload
   try{
    if(k==='gallery'){for(const file of [...el.files].slice(0,4-sd.gallery.length))sd.gallery.push(await resize(file,640));if(el.files.length>4)toast('A galeria usa até 4 fotos.')}
    else sd[k]=await resize(el.files[0],k==='avatar'?320:960)
    if(k==='gallery'&&!sd.blocks.gallery){sd.blocks.gallery=true}
    ctx.render()
   }catch{toast('Escolha uma foto válida.',true)}
   return
  }
  sync()
 })
 return {
  siteHours:()=>openHours(draft.studio,v=>{Object.assign(draft.studio,v);preview();toast('Salve o site para aplicar.')}),
  siteMode:id=>{$('.seg').scrollIntoView({block:'start'});$('#builder').classList.toggle('show-preview',id==='view');document.querySelectorAll('[data-do=siteMode]').forEach(b=>b.classList.toggle('on',b.dataset.id===id))},
  siteDefault:()=>{const d=defaultSite(ctx.db.studio);Object.assign(sd,{theme:d.theme,accent:d.accent,button:d.button,font:d.font});ctx.render();toast('Estilo padrão aplicado. Salve para manter.')},
  removeImg:id=>{if(id[0]==='g')sd.gallery.splice(+id.slice(1),1);else sd[id]='';ctx.render()},
  saveSite:()=>{
   sync()
   if(!slugify(sd.slug))throw Error('Escolha um nome para o link.')
   checkCatalog(draft)
   return ctx.save(d=>{
    const {studio,services}=structuredClone(draft)
    d.studio={...studio,loyaltyConfig:d.studio.loyaltyConfig}
    d.services=services
    d.site=structuredClone(sd)
   },'Site salvo · link atualizado')
  },
  publishCatalog:async(_,button)=>{
   if(!ctx.account.activePlan||!$('#siteForm').reportValidity())return
   sync();checkCatalog(draft)
   if(sd.slug.length<2)throw Error('Use pelo menos duas letras no link.')
   if(!confirm('Publicar fotos, serviços visíveis, endereço, contato e horários na internet? A chave Pix aparecerá após a reserva. A agenda online é separada da local.'))return
   button.disabled=true
   try{
    const snapshot=structuredClone({...draft,site:sd})
    const result=await rpc('publish_studio_catalog',{p_catalog:snapshot,p_previous:ctx.db.publication?.id||null},ctx.account.session.access_token)
    const url=siteLink(snapshot)+'&online=1'
    await ctx.save(d=>Object.assign(d,snapshot,{studio:{...snapshot.studio,loyaltyConfig:d.studio.loyaltyConfig},publication:{id:result,url}}),'Catálogo publicado · abra a versão publicada para compartilhar')
   }finally{button.disabled=false}
  },
  qrDownload:async()=>{
   const url=ctx.db.publication?.url||siteLink({...ctx.db,site:sd}),cv=document.createElement('canvas'),g=cv.getContext('2d')
   try{await document.fonts.load('700 40px Cormorant')}catch{/* Fonte do sistema. */}
   cv.width=1200;cv.height=1500
   g.fillStyle='#FAF6F2';g.fillRect(0,0,1200,1500);g.textAlign='center'
   g.fillStyle='#1E1917';g.font='700 84px Cormorant, Georgia, serif';g.fillText(ctx.db.studio.name.slice(0,28),600,190)
   g.fillStyle='#9F5647';g.font='700 30px Jakarta, Arial, sans-serif';g.fillText('APONTE A CÂMERA E AGENDE',600,262)
   drawQr(g,url,190,330,820)
   g.fillStyle='#6B5B53';g.font='500 26px Jakarta, Arial, sans-serif';g.fillText(url.replace(/^https?:\/\//,'').slice(0,70),600,1260)
   cv.toBlob(b=>{if(b){download(b,'qr-'+sd.slug+'.png');toast('QR Code pronto para imprimir')}},'image/png')
  }
 }
}
