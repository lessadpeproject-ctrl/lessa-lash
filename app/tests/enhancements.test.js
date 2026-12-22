import test from 'node:test'
import assert from 'node:assert/strict'
import { seed } from '../js/seed-data.js'
import { brCode, crc16, deposit, depositGuide, paymentLink } from '../js/pix-brcode.js'
import {needsOnboarding,applyOnboarding} from '../js/onboarding.js'
const setupInput={
 name:' Estúdio Bela Lash ',pro:'Camila Souza',phone:'(11) 90000-0000',city:'São Paulo',
 start:'09:00',end:'18:00',workDays:[1,3,5],pause:true,
 depositConfig:{enabled:true,type:'percent',percent:35.5},
 services:[{name:'Fox Eye',price:120,id:'fox'}]
}

test('Cadastro automático depende de compra ativa e cadastro pendente',()=>{
 assert.equal(needsOnboarding(seed(),null),false)
 assert.equal(needsOnboarding({}, {activePlan:null}),false)
 assert.equal(needsOnboarding(seed(),{activePlan:'essential'}),true)
 assert.equal(needsOnboarding({onboardingCompleted:true},{activePlan:'pro'}),false)
})
test('Cadastro valida identidade, agenda, sinal e pelo menos um serviço',()=>{
 const db=seed()
 for(const [override,re] of [[{name:' x '},/estúdio/],[{pro:' '},/profissional/],[{phone:'9'},/WhatsApp/],[{workDays:[]},/dia/],[{start:'19:00'},/fechamento/],[{services:[]},/serviço/],[{depositConfig:{enabled:true,percent:101}},/porcentagem/]]){
  assert.throws(()=>applyOnboarding(db,{...setupInput,...override}),re)
 }
 assert.equal(db.studio.name,'Studio Aurora')
})
test('Cadastro limpa exemplos, aplica serviços, identidade, horários e sinal sem alterar a origem',()=>{
 const db=seed(),result=applyOnboarding(db,setupInput)
 for(const k of ['events','clients','stock','ledger'])assert.equal(result[k].length,0,k)
 assert.equal(result.demo,false)
 assert.ok(result.onboardingCompleted&&Date.parse(result.onboardingCompletedAt))
 assert.equal(result.site.slug,'estudio-bela-lash')
 assert.equal(result.studio.pro,'Camila Souza')
 assert.equal(result.studio.phone,'11900000000')
 assert.deepEqual(result.studio.workDays,[1,3,5])
 assert.equal(result.studio.pause.end,'13:30')
 assert.equal(result.services[0].duration,120)
 assert.equal(result.services.length,1)
 assert.equal(deposit(result.studio,result.services[0]).cents,4260)
 assert.equal(db.clients.length,6)
 assert.ok(!JSON.stringify(result).includes('Studio Aurora'))
})
test('Cadastro preserva registros próprios e permite manter exemplos ou editar o perfil novamente',()=>{
 const db=seed()
 db.clients.push({id:'minha',name:'Teste'})
 db.ledger.push({name:'Meu lançamento',amount:25})
 const first=applyOnboarding(db,{...setupInput,clearDemo:false,slug:'Bela & Cílios!',avatar:'foto'})
 assert.equal(first.clients.length,7)
 assert.equal(first.site.slug,'bela-cilios')
 assert.equal(first.site.avatar,'foto')
 assert.equal(applyOnboarding(first,setupInput).clients.length,7)
 const cleared=applyOnboarding(db,setupInput)
 assert.deepEqual(cleared.clients.map(c=>c.id),['minha'])
 assert.equal(cleared.ledger[0].amount,25)
})

import {loyaltySummary,loyaltyList,clientCard} from '../js/loyalty.js'
import {stampClient} from '../js/storage.js'
import {prepareDemoCards} from '../js/seed-data.js'

test('Clientes conta pessoas, cartões parciais, prêmios, selos e resgates da demo',()=>{
 const db=seed(),p=db.studio.loyaltyConfig
 assert.ok(p.enabled&&p.auto)
 assert.equal(p.goal,6)
 assert.deepEqual(loyaltySummary(db.clients,p.goal),{
  total:6,withStamps:5,stamps:17,progress:4,ready:1,empty:1,redemptions:1
 })
 assert.equal(loyaltySummary(db.clients,5).ready,2)
 assert.equal(loyaltySummary(db.clients,8).ready,0)
 assert.equal(seed(false).studio.loyaltyConfig.enabled,false)
 assert.equal(loyaltySummary([],6).total,0)
 const clean=applyOnboarding(db,setupInput)
 assert.equal(clean.clients.length,0)
 assert.equal(clean.studio.loyaltyConfig.enabled,false)
})
test('Fidelidade filtra por grupo, acento e WhatsApp, com mais selos primeiro e desempate pelo nome',()=>{
 const {clients}=seed()
 const ids=(q,group)=>loyaltyList(clients,6,q,group).map(c=>c.id)
 assert.deepEqual(ids('','ready'),['0'])
 assert.deepEqual(ids('','progress'),['1','2','3','4'])
 assert.deepEqual(ids('','empty'),['5'])
 assert.deepEqual(ids('(11) 00000-0002'),['2'])
 assert.deepEqual(ids('lÁuRa'),['1'])
 assert.deepEqual(ids('Clara','ready'),[])
 clients[2].stamps=5
 assert.deepEqual(ids(''),['0','2','1','3','4','5'])
 assert.equal(clients[1].id,'1')
})
test('Ação de fidelidade usa o id do cartão, preserva excedentes e não afeta outra cliente',()=>{
 const db=seed(),[marina,laura]=db.clients
 const before=structuredClone(marina)
 assert.match(clientCard(db,laura,'teste',true),/data-client="1" data-id="1"/)
 assert.throws(()=>stampClient(db,'inexistente',1),/Cliente/)
 stampClient(db,laura.id,1)
 assert.equal(loyaltySummary(db.clients,6).ready,2)
 stampClient(db,laura.id,1)
 stampClient(db,laura.id,'redeem')
 assert.equal(laura.stamps,1)
 assert.equal(laura.redemptions.length,1)
 assert.throws(()=>stampClient(db,laura.id,'redeem'),/faltam/)
 stampClient(db,laura.id,-1)
 stampClient(db,laura.id,-1)
 assert.equal(laura.stamps,0)
 db.studio.loyaltyConfig.enabled=false
 assert.throws(()=>stampClient(db,laura.id,1),/em Clientes/)
 assert.deepEqual(before,marina)
})
test('Só a demo antiga sem histórico recebe exemplos de fidelidade uma vez',()=>{
 const db=seed()
 db.studio.loyaltyConfig.enabled=false
 assert.equal(prepareDemoCards(db),false)
 for(const c of db.clients){delete c.cardRef;delete c.stamps;delete c.redemptions}
 db.studio.loyaltyConfig.goal=10
 assert.equal(prepareDemoCards(db),false)
 db.studio.loyaltyConfig.goal=6
 assert.equal(prepareDemoCards(db),true)
 assert.equal(prepareDemoCards(db),false)
 assert.equal(db.clients[0].stamps,6)
 assert.equal(prepareDemoCards(seed(false)),false)
})
