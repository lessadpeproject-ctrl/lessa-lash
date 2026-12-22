import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {APP_MODULES,FAQ_ITEMS,FALLBACK_CATALOG,TOUR} from '../js/landing-data.js'
import {localCard,decodeCard,loyaltyLink} from '../js/loyalty.js'
import {seed} from '../js/seed-data.js'
import {BRAND_CONFIG} from '../js/brand-config.js'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const landing=read('js/landing.js')

test('Cada página preserva o próprio título e somente títulos vazios recebem a marca',async()=>{
 try{
  for(const file of ['index.html','app/index.html','fidelidade/index.html','vazio']){
   const title=file==='vazio'?'   ':read(file).match(/<title>(.*?)<\/title>/)[1]
   globalThis.document={title,addEventListener(){}}
   await import('../js/ui-utils.js?teste='+file)
   assert.equal(document.title,title.trim()||'Lessa Lash · '+BRAND_CONFIG.tagline)
  }
 }finally{delete globalThis.document}
})

test('Acervo principal e de reserva somam 23 materiais e 165 páginas por edição',()=>{
 const items=JSON.parse(read('../materiais/catalogo.json')).items
 assert.deepEqual(FALLBACK_CATALOG.map(i=>[i.id,i.pages]),items.map(i=>[i.id,i.pages]))
 assert.equal(items.length,23)
 assert.equal(items.reduce((total,item)=>total+item.pages,0),165)
 for(const text of [landing,read('termos/index.html'),read('obrigado/index.html'),FAQ_ITEMS().flat().join(' '),APP_MODULES.flat().join(' ')]){
  assert.match(text,/23 materiais/)
  assert.match(text,/165 páginas por edição/)
  assert.doesNotMatch(text,/104 páginas|18 Arquivos A4|01 \/ 18/i)
 }
 assert.match(landing,/01 \/ 23/)
})

test('Acesso direto mostra a prévia e cartão inválido nunca vira demonstração',()=>{
 const demo=localCard('')
 assert.deepEqual([demo.studio,demo.name,demo.count,demo.goal],['Studio Aurora','Marina Reis',4,6])
 assert.throws(()=>decodeCard(''))
 for(const hash of ['invalido','card=123','!','e30']) assert.throws(()=>localCard(hash))
 const db=seed(true)
 const hash=new URL(loyaltyLink(db,db.clients[1])).hash.slice(1)
 assert.deepEqual(localCard(hash),decodeCard(hash))
 assert.equal(localCard(hash).count,5)
})

test('A página mostra a gestão em Clientes, o sinal opcional e os seis destinos do tour',()=>{
 for(const text of [landing,read('js/landing-data.js')])assert.doesNotMatch(text,/—|Configura 1 vez em Meu Site/)
 assert.match(landing,/href="\.\/app\/#fidelidade">Abrir Cartões Fidelidade no app/)
 for(const text of [landing,FAQ_ITEMS().flat().join(' '),APP_MODULES.flat().join(' ')]){
  assert.match(text,/Clientes.*Cartões Fidelidade/)
  assert.match(text,/valor fixo/)
 }
 assert.match(read('index.html'),/sinal opcional/)
 assert.match(landing,/Sem sinal/)
 assert.deepEqual(TOUR.map(row=>row[3]),['app/#site','agendar/#reservar','app/#whatsapp','app/#agenda','app/#fidelidade','app/#caixa'])
 assert.match(read('sw.js'),/lash-local-v16/)
})
