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
