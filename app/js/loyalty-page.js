import {siteStyle,themes} from './site-builder.js'
import {localCard,checkCard,stamps} from './loyalty.js'
import {rpc} from './supabase-client.js'
import {qrSvg,drawQr,qrMatrix} from './qr.js'
import {BRAND_CONFIG as config} from './brand-config.js'
import {installButton} from './install-pwa.js'
import {$,download,esc,modal} from './ui-utils.js'

window.addEventListener('hashchange',()=>location.reload())
const hash=location.hash.slice(1),token=/^card=[a-f0-9]{64}$/.test(hash)?hash.slice(5):''
const manifest={name:'Meu cartão de fidelidade',short_name:'Fidelidade',id:location.pathname+'?cartao',start_url:location.href,scope:location.origin+location.pathname,display:'standalone',icons:[192,512].map(n=>({src:new URL('../assets/icons/'+n+'.png',location.href).href,sizes:n+'x'+n,type:'image/png'}))}
const link=document.createElement('link')
link.rel='manifest';link.href=URL.createObjectURL(new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'}));document.head.append(link)
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})
try{
 const c=token?checkCard(await rpc('get_public_loyalty_card',{p_token:token})):localCard(hash)
 const theme=themes.find(t=>t.id===c.theme)||themes[0]
 document.body.style.cssText=siteStyle({...theme,theme:theme.id,accent:c.accent})
 const note=!hash?'Prévia de demonstração':token?'Confira o saldo com o estúdio.':'Prévia do saldo no envio. Confirme o resgate na ficha do estúdio.'
 let qr=location.href
 try{qrMatrix(qr)}catch{qr='Conferir na ficha do estúdio · '+[c.ref,c.count+'/'+c.goal].join(' ')}
 const buttons=`<button class="primary" data-png>Salvar no celular · Cartão PNG</button>${installButton()}`
 $('main').innerHTML=`<div class="stack"><section class="panel stack pass">
 <span class="kicker">${esc(c.studio)} · Fidelidade</span>
 <h1>${esc(c.name)}, ${c.count>=c.goal?'prêmio disponível!':'seu cartão'}</h1>
 ${stamps(c.count,c.goal)}
 <b>${c.count}/${c.goal} selos</b><h2>${esc(c.reward)}</h2>
 <small>${esc(c.rule)}</small>
 ${qrSvg(qr,{label:'Conferência de fidelidade'})}
 ${hash?`<small>Conferência na bancada · ${esc(c.ref)}<br>${note}</small>`:
 '<small>Prévia de demonstração · Gere o link real na aba <a href="../app/#fidelidade">Clientes → Cartões Fidelidade</a></small>'}</section>
 ${buttons}
 <a class="btn dark" href="../agendar/${hash?'?estudio='+encodeURIComponent(c.slug):''}${token?'&online=1':''}">Agendar próximo horário →</a>
 ${hash?'<button id="google">Adicionar à Carteira do Google</button>':''}</div>`
 if(hash)$('#google').onclick=async()=>{
  try{
   if(!token||!config.googleWalletEnabled||!/^https:\/\//.test(config.googleWalletEndpoint))throw Error()
   const res=await fetch(config.googleWalletEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),redirect:'error'})
   const {saveUrl}=await res.json()
   if(!res.ok||!/^https:\/\/pay\.google\.com\/gp\/v\/save\/[\w.-]+$/.test(saveUrl))throw Error()
   location.assign(saveUrl)
  }catch{modal('Carteira do Google indisponível',`<div class="stack"><p>Este cartão ainda não tem emissão conectada. Você pode salvar a imagem ou adicionar o link à tela inicial.</p>${buttons}</div>`)}
 }
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-png]'))return
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920
  const g=cv.getContext('2d')
  g.fillStyle=theme.bg;g.fillRect(0,0,1080,1920)
  g.strokeStyle=theme.accent;g.lineWidth=3;g.strokeRect(50,50,980,1820)
  function line(txt,y,size,serif=false){
   g.fillStyle=theme.text;g.textAlign='center';g.font='600 '+size+'px '+(serif?'Cormorant, Georgia':'Jakarta, Arial')
   g.fillText(txt,540,y,860)
  }
  line(c.studio,180,62,true);line('CARTÃO FIDELIDADE',262,30);line(c.name,435,100,true)
  const cols=c.goal===6?3:c.goal===8?4:5
  for(let i=0;i<c.goal;i++){
   const x=540+(i%cols-(cols-1)/2)*170,y=600+175*Math.floor(i/cols)
   g.beginPath();g.arc(x,y,66,0,Math.PI*2);g.stroke()
   if(i<c.count){g.fillStyle=theme.accent;g.fill();g.fillStyle=theme.bg;g.font='70px Arial';g.fillText('✦',x,y+24)}
  }
  line(c.count+' / '+c.goal+' selos',965,38);line(c.reward,1080,66,true);line(c.rule,1150,30)
  drawQr(g,qr,295,1210,490);line('Conferência no estúdio · '+(c.ref||''),1770,32);line(note,1820,24)
  cv.toBlob(blob=>download(blob,'fidelidade.png'))
 })
}catch{$('main').innerHTML='<section class="panel"><h1>Cartão indisponível</h1><p>Peça ao estúdio o link atualizado.</p><a class="btn dark" href="../app/#fidelidade">Voltar a Cartões Fidelidade →</a></section>'}
