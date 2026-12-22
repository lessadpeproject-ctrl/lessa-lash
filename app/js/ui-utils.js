import {BRAND_CONFIG as B} from './brand-config.js'
export const $=(s,root=document)=>root.querySelector(s)
export const esc=(s='')=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const money=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export const day=(delta=0,from)=>{let d=from?new Date(from+'T12:00'):new Date();d.setDate(d.getDate()+delta);return [d.getFullYear(),... [d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0'))].join('-')}
export const date=(d,opts={day:'2-digit',month:'short',weekday:'short'})=>new Date(d+'T12:00').toLocaleDateString('pt-BR',opts)
export const age=d=>Math.round((Date.parse(day())-Date.parse(d))/86400000)
export const logo=`<span class="logo"><img src="${new URL('../assets/icons/mark.svg',import.meta.url)}" alt="">${esc(B.brandName)}</span>`
export const check='<svg class="check" viewBox="0 0 24 24"><path d="M4 13l5 5L21 5"/></svg>'
export const copyBtn=(text,title='Copiar')=>`<button type="button" data-copy="${esc(text)}">${title}</button>`
export const digits=s=>s.replace(/\D/g,'')
export const slugify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40).replace(/-+$/,'')
export function download(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),4000)
}
export function wa(phone,msg,title='WhatsApp'){
 let n=digits(phone)
 return n?`<a class="btn green" target="_blank" rel="noreferrer" href="https://wa.me/${n.length<=11?'55':''}${n}?text=${encodeURIComponent(msg)}">${title} ↗</a>`:''
}
export function field(title,name,value='',type='text',attrs=''){
 return `<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" ${type==='text'?'maxlength="60"':''} ${attrs}></label>`
}
export const phoneField=(v='',required=true)=>field('WhatsApp com DDD','phone',v,'tel',`pattern="(?:55)?[0-9]{10,11}" placeholder="Apenas números" maxlength="13" ${required?'required':''}`)
export const select=(label,name,list,v)=>`<label>${label}<select name="${name}">${list.map(t=>{let [key,val]=Array.isArray(t)?t:[t,t];return `<option value="${esc(key)}" ${String(key)===String(v)?'selected':''}>${esc(val)}</option>`}).join('')}</select></label>`
export const values=form=>Object.fromEntries(new FormData(form))
export function modal(title,body){
 const el=$('dialog')
 el.innerHTML=`<div class="row spread"><h2>${esc(title)}</h2><button type="button" aria-label="Fechar" data-close>×</button></div>${body}<div class="alert" role="alert"></div>`
 el.showModal();el.scrollTop=0
 return el
}
let timer
export function toast(msg,bad=false){
 let el=$('dialog[open] .alert')||$('#toast')
 el.innerHTML=(bad?'':check)+esc(msg)
 el.className=(el.id?'':'alert ')+(bad?'error shake':'show')
 el.scrollIntoView({block:'nearest'})
 clearTimeout(timer);timer=setTimeout(()=>{el.textContent='';el.classList.remove('show','shake','error')},3500)
}
export function pop(el,s){el.innerHTML=s;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
export const paths=['M3 10L12 3l9 7v11h-6v-7H9v7H3Z','M3 6h18v15H3zM7 3v6m10-6v6M3 11h18','M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-7 8-7t8 7','M3 6h18v14H3zM3 6l14-3v3m4 5h-6v4h6','M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15','M10 2h4l1 3 3 1 3-1 2 4-3 3 3 3-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 3-3-3-3 2-4 3 1 3-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0','M19 5L5 19M5 8v11h11','M5 19L19 5M8 5h11v11','M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10 18h4M8 7h8M8 11h5','M4 5h16v11H9l-5 4zM8 9h8M8 12h5']
export const icon=i=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>`
if(typeof document!=='undefined'){
 if(!document.title.trim()) document.title=B.brandName+' · '+B.tagline
 document.addEventListener('click',async e=>{
  const btn=e.target.closest('button');if(!btn)return
  if(btn.hasAttribute('data-close'))$('dialog').close()
  if(btn.dataset.copy)try{await navigator.clipboard.writeText(btn.dataset.copy);toast('Copiado!')}catch{window.prompt('Copie o texto',btn.dataset.copy)}
 })
 document.addEventListener('invalid',e=>{let el=e.target;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')},true)
}
export const art=name=>`<img class="photo" alt="" hidden data-art="${name}">`
export function loadArt(){
 for(let img of document.querySelectorAll('[data-art]')){
  img.onload=()=>{img.hidden=false;img.parentElement.classList.add('loaded')}
  img.onerror=()=>img.hidden=true
  img.src=new URL('../assets/fichas/'+img.dataset.art+'.png',import.meta.url)
  img.removeAttribute('data-art')
 }
}
