import {normalize,models} from './catalog.js'
import {day} from './ui-utils.js'
import {styles,presets} from './eye-map.js'
const names=['Marina Reis','Laura Nunes','Alice Castro','Ana Lima','Bia Rocha','Clara Matos']
const demoStamps=[6,5,3,2,1,0]

// Só a antiga demonstração intacta recebe os cartões de exemplo.
export function prepareDemoCards(db){
 const p=db.studio.loyaltyConfig
 if(!db.demo||db.onboardingCompleted||db.studio.name!=='Studio Aurora'||db.clients.length!==names.length)return false
 if(p&&(p.enabled||p.goal!==6||!p.auto||p.reward!=='Design de Sobrancelhas grátis'||p.rule!=='Um selo por atendimento concluído.'))return false
 if(!db.clients.every((c,i)=>c.id===String(i)&&c.name===names[i]&&c.phone==='1100000000'+i&&
   c.stamps==null&&!c.cardRef&&!c.cardToken&&!c.redemptions))return false
 db.studio.loyaltyConfig={enabled:true,goal:6,auto:true,reward:'Design de Sobrancelhas grátis',rule:'Um selo por atendimento concluído.'}
 db.clients.forEach((c,i)=>{c.stamps=demoStamps[i]})
 db.clients[0].redemptions=[{date:day(-45),reward:db.studio.loyaltyConfig.reward,goal:6}]
 return true
}
export function seed(demo=true){
 const services=[['Volume brasileiro',120,160,20],['Manutenção',75,95,15],['Fio a fio',90,130,25]].map(([name,duration,price,interval],id)=>({id:String(id),name,duration,price,interval}))
 services[0].featured=true
 if(demo)services.push({...models[15],id:'3'})
 const studio={name:demo?'Studio Aurora':'Meu estúdio',pro:demo?'Helena':'',phone:demo?'11000000000':'',insta:demo?'@aurora.exemplo':'',address:demo?'Jardins · São Paulo':'',pix:'',start:'08:00',end:'19:00'}
 const clients=[],events=[],ledger=[],stock=[]
 if(demo){
 names.forEach((name,i)=>{
 const style=styles[(i+1)%6]
 clients.push({id:String(i),name,phone:'1100000000'+i,birthday:i===2?'1996-'+day().slice(5):'1996-08-14',note:i===0?'Sensibilidade à fita. Revisar antes do atendimento.':'',maps:[{date:day(-21),style,z:presets[style],curve:['D','C','CC'][i%3],thick:'0.07',glue:['Âmbar','Velvet','Brisa'][i%3],humidity:55,temp:23,stars:4}]})
 })
 ;[[0,0,0,'09:00'],[1,1,0,'12:30'],[2,2,0,'15:00'],[3,2,1,'10:00'],[4,0,1,'14:00'],[0,0,-21,'09:00'],[4,1,-17,'11:00'],[5,2,-26,'13:00'],[3,0,-2,'10:00'],[1,1,-1,'08:00']].forEach(([client,s,d,time],i)=>{
 let service=services[s],date=day(d)
 events.push({id:String(i),client:String(client),service,date,time,status:d<0?'Concluído':i===1?'Aguardando Sinal':'Confirmado'})
 if(d<0)ledger.push({date,name:clients[client].name,amount:service.price})
 })
 ledger.push({date:day(),name:'Reposição de fios',amount:-42})
 ;['Cola','Primer','Removedor','Fios','Pads','Microbrush'].forEach((name,i)=>stock.push({name,opened:day(-26+i),qty:[2,1,2,7,24,18][i],min:1,glue:i===0}))
 }
 const db={demo,studio,services,clients,events,ledger,stock,customPresets:[],waTemplates:{},waLog:[],waSettings:{webhook:''}}
 if(demo)prepareDemoCards(db)
 return normalize(db)
}
