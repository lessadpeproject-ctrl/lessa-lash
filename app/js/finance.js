import {$,day,date,age,field,select,esc,values,money,pop,modal} from './ui-utils.js'
let month=day().slice(0,7)
const items=[['Frasco de cola (R$)',85],['Usos por frasco',30],['Caixa de fios (R$)',55],['Usos por caixa',8],['Pads, fita e descartáveis (R$)',6],['Energia e aluguel por sessão (R$)',10],['Tempo (min)',120],['Meta por hora (R$)',50],['Preço atual (R$)',160]]
export function estimate([g,n,f,q,p,r,t,h,price]){
 if(!n||!q)return 'Informe os rendimentos.'
 const cost=g/n+f/q+p+r
 return [['Custo por atendimento',cost],['Lucro atual',price-cost],['Preço sugerido',cost+t*h/60]].map(([k,v])=>`<div>${k}<h3>${money(v)}</h3></div>`).join('')
}
export function cashView({db,stats}){
 items[6][1]=db.services[0].duration;items[8][1]=db.services[0].price
 const rows=db.ledger.filter(l=>l.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date))
 const sum=(m,sgn)=>db.ledger.filter(l=>l.date.startsWith(m)&&l.amount*sgn>0).reduce((a,b)=>a+Math.abs(b.amount),0)
 const inc=sum(month,1),out=sum(month,-1)
 const bars=Array.from({length:5},(_,i)=>{let d=new Date(month+'-01T12:00');d.setMonth(d.getMonth()+i-4);let m=d.toISOString().slice(0,7);return [m,sum(m,1),sum(m,-1)]})
 const max=Math.max(1,...bars.flatMap(b=>b.slice(1)))
 return `<div class="row spread"><h1>Caixa</h1><div class="row"><input type="month" id="month" aria-label="Mês" value="${month}"><button class="primary" data-do="addMoney">＋ Novo lançamento</button></div></div>${stats([['Entradas',money(inc)],['Despesas',money(out)],['Lucro líquido',money(inc-out)]])}
 <div class="columns"><div class="stack"><section class="panel stack"><h2>Movimento mensal</h2><small>● Entradas　<span class="time">● Despesas</span></small>
 <svg viewBox="0 0 420 140" role="img" aria-label="Entradas e despesas dos últimos cinco meses">${bars.map(([m,a,b],i)=>`<g transform="translate(${i*84+19})"><title>${money(a)} / ${money(b)}</title>${[a,b].map((v,j)=>`<rect x="${j*23}" width="19" y="${110-98*v/max}" height="${98*v/max}" rx="4" fill="${j?'#B86B5A':'#382c27'}"/>`).join('')}<text x="20" text-anchor="middle" y="132" font-size="13">${date(m+'-01',{month:'short'})}</text></g>`).join('')}</svg>
 <div class="scroll">${rows.map(l=>`<div class="row line spread"><div>${esc(l.name)}<small>${date(l.date)}</small></div><b>${money(l.amount)}</b></div>`).join('')||'Sem lançamentos'}</div></section>
 <section class="panel stack"><h2>Estoque e validade</h2><small>Alertas de rotina. Respeite primeiro a validade e as condições do fabricante.</small>${db.stock.map((v,i)=>{
 let n=age(v.opened)
 return `<button data-id="${i}" data-do="stock" class="row spread"><span>${esc(v.name)} · ${v.qty} un. ${v.qty<=v.min?'· Repor':''}</span>${v.glue?`<span class="${n>=30?'error':n>=25?'warn':''}">${n} dias ${n>=30?'· Trocar cola':n>=25?'· Atenção':''}</span><progress max="30" value="${n}"></progress>`:'Editar'}</button>`}).join('')}<button data-do="stock">＋ Insumo</button></section></div>
 <form id="cost" class="panel stack"><h2>Precificação Lash</h2><p>Simule com seus custos por sessão.</p>${select("Trabalho","costService",db.services.map(s=>[s.id,s.name]))}<div class="two">${items.map(([k,v],i)=>field(k,'v'+i,v,'number',`required min="${[1,3].includes(i)?1:0}" step=".01"`)).join('')}</div><div id="suggest" class="stack banner">${estimate(items.map(t=>t[1]))}</div><small>Estimativa antes de taxas e impostos não incluídos nos custos.</small></form></div>`
}
export function cashActions(ctx){
 document.addEventListener('change',e=>{if(e.target.name==='costService'){const s=ctx.db.services.find(s=>s.id===e.target.value);$('#cost [name=v6]').value=s.duration;$('#cost [name=v8]').value=s.price; e.target.dispatchEvent(new Event('input',{bubbles:true}))}if(e.target.id==='month'&&e.target.value){month=e.target.value;ctx.render()}})
 document.addEventListener('input',e=>{if(e.target.closest('#cost'))pop($('#suggest'),$('#cost').checkValidity()?estimate(items.map((_,i)=>+$('#cost').elements['v'+i].value)):'Complete os campos.')})
 return {
 addMoney:()=>modal('Novo lançamento',`<form data-form="money" class="stack">${select('Tipo','kind',['Entrada','Despesa'])}${field('Descrição','name','','text','required')}${field('Valor (R$)','amount','','number','min=".01" step=".01" required')}${field('Data','date',day(),'date','required')}<button class="primary">Registrar</button></form>`),
 money:v=>ctx.save(d=>{month=v.date.slice(0,7);d.ledger.push({...v,amount:+v.amount*(v.kind==='Entrada'?1:-1)})}),
 stock:i=>{
 let v=ctx.db.stock[i]||{opened:day(),min:1,qty:1}
 modal('Insumo',`<form data-form="supply" class="stack" data-id="${i??''}">${field('Nome','name',v.name,'text','required')}${select('Categoria','kind',['Cola','Outro'],v.glue?'Cola':'Outro')}${field('Abertura','opened',v.opened,'date',`required max="${day()}"`)}${field('Quantidade','qty',v.qty,'number','required min="0"')}${field('Mínimo','min',v.min,'number','required min="0"')}<button class="primary">Salvar insumo</button></form>`)
 },
 supply:(v,f)=>ctx.save(d=>{d.stock[f.dataset.id||d.stock.length]={...v,glue:v.kind==='Cola',qty:+v.qty,min:+v.min}})
 }
}
