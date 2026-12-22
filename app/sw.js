const cacheName='lash-local-v16'
const vendor=[
 './vendor/gsap.min.js','./vendor/ScrollTrigger.min.js','./vendor/Flip.min.js',
 './vendor/lenis.min.js','./vendor/lenis.css',
 './vendor/embla-carousel.umd.js',
 './vendor/atropos.min.js','./vendor/atropos.min.css',
 './vendor/auto-animate.min.js'
]
const editorial=[
 'bancada-app-caderno-lifestyle','brow-lamination-editorial','capa-kit-lash','hero-lash-atendimento',
 'mapping-boneca','mapping-esquilo','mapping-fox','mapping-gatinho','mapping-natural','mapping-wispy-brasileiro'
].map(n=>'./assets/editorial/'+n+'.webp')
const shell=[
 './','./app/','./agendar/','./fidelidade/','./obrigado/','./termos/','./privacidade/','./reembolso/','./manifest.webmanifest',
 ...['tokens','landing','app','print','legal'].map(n=>'./css/'+n+'.css'),
 ...['app','onboarding','booking','loyalty','loyalty-page','pix-brcode','install-pwa','studio-tools','catalog','model-editor','brand-config','clients','eye-map','finance','landing','landing-data','legal-page','materials','qr','sales-tracking','seed-data','signature-pad','site-builder','storage','supabase-client','ui-utils','whatsapp'].map(n=>'./js/'+n+'.js'),
 ...vendor,
 ...editorial,
 ...["meu-site-modelos","agendar-vitrine","hoje-whatsapp","agenda","mapa-olhar","caixa-fichas"].map(n=>'./assets/screens/screen-'+n+'.webp'),
 './assets/icons/mark.svg','./assets/icons/192.png','./assets/icons/512.png',
 './assets/fonts/cormorant-garamond.woff2','./assets/fonts/plus-jakarta-sans.woff2'
]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 for(let i=0;i<shell.length;i+=5){
  await Promise.all(shell.slice(i,i+5).map(path=>cache.add(new URL(path,self.location.href))))
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('lash-local-')&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(['catalogo.json','fichas-treino-50.json'].some(n=>u.href===new URL('../materiais/'+n,location.href).href)){
  e.respondWith(fetch(e.request).then(r=>r.status===404?new Response(null,{status:204}):r).catch(()=>new Response(null,{status:204})))
  return
 }
 if(u.origin===location.origin&&e.request.method==='GET'&&u.pathname===new URL('./fidelidade/',location.href).pathname){
  e.respondWith(fetch(e.request).catch(()=>caches.match('./fidelidade/',{cacheName})))
  return
 }
 if(u.origin!==location.origin||e.request.method!=='GET'||!shell.some(p=>new URL(p,location.href).href===u.href)&&!u.pathname.includes('/assets/fichas/')&&!u.pathname.includes('/assets/editorial/')&&!u.pathname.includes('/vendor/'))return
 // O servidor entrega os arquivos atuais durante a edição local.
 if(navigator.onLine && ['localhost','127.0.0.1'].includes(location.hostname))return
 e.respondWith((async()=>{
 let response
 try{response=await fetch(e.request)}
 catch{
  const cached=await caches.match(e.request,{cacheName})
  if(cached)return cached
  throw new Error('Recurso indisponível offline')
 }
 if(response.ok){
  try{const cache=await caches.open(cacheName);await cache.put(e.request,response.clone())}
  catch{/* A falta de espaço local não deve bloquear uma resposta online. */}
 }
 return response
 })())
})
