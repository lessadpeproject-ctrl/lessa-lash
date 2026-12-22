import {modal} from './ui-utils.js'
let promptEvent,added=false
const installed=()=>added||navigator.standalone||matchMedia('(display-mode: standalone)').matches
export const installButton=()=>`<button type="button" data-install ${installed()?'disabled':''}>${installed()?'Instalado na tela inicial ✓':'Instalar no celular'}</button>`
export function installGuide(){
 const el=modal('Adicionar à tela inicial','<div class="stack" id="osGuide"></div>')
 function guide(ios){
  const steps=ios?['Abra esta página no Safari.','Toque em Compartilhar ↑.','Escolha Adicionar à Tela de Início e toque em Adicionar.']:['Abra esta página no Chrome.','Toque no menu ⋮ no canto superior.','Escolha Adicionar à tela inicial ou Instalar aplicativo e confirme.']
  el.querySelector('#osGuide').innerHTML=`<div class="row"><button data-os="0" class="${ios?'':'active'}">Android</button><button data-os="1" class="${ios?'active':''}">iPhone</button></div>${steps.map((s,i)=>`<div class="row line"><b class="avatar">${i+1}</b><span>${s}</span></div>`).join('')}`
 }
 el.querySelector('#osGuide').onclick=e=>{if(e.target.dataset.os)guide(e.target.dataset.os==='1')}
 guide(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
}
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
 window.addEventListener('appinstalled',()=>{
  added=true
  document.querySelectorAll('[data-install]').forEach(b=>b.outerHTML=installButton())
 })
 document.addEventListener('click',async e=>{
  if(!e.target.closest('[data-install]'))return
  const event=promptEvent
  if(event){
   promptEvent=null
   try{await event.prompt();await event.userChoice;return}catch{}
  }
  installGuide()
 })
}
