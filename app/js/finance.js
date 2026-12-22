import {$,day,date,age,field,select,esc,values,money,pop,modal} from './ui-utils.js'
export const expenses=['Aluguel do espaço','Reposição de materiais','Cola e fios','Descartáveis','Energia/água/internet','Marketing','Cursos/equipamentos','Taxas/impostos','Outros']
export const incomes=['Atendimento','Sinal recebido','Venda Home Care','Outros']
const methods=['Pix','Dinheiro','Cartão crédito','Cartão débito']
const shortcuts=[['Aluguel',0],['Reposição de fios',2],['Cola nova',2],['Pads e descartáveis',3],['Energia/Internet',4]]
let filter='Todos'
const group=l=>l.category||(l.amount<0?'Outros':'Atendimento')
export function expenseSummary(rows){
 return expenses.map(k=>[k,rows.filter(l=>l.amount<0&&group(l)===k).reduce((n,l)=>n-Math.round(l.amount*100),0)/100]).filter(([,v])=>v)
}
export function repeatFixed(ledger,target){
 const seen=new Map()
 for(const l of ledger.filter(x=>x.series&&x.date.slice(0,7)<=target).sort((a,b)=>a.date.localeCompare(b.date)))seen.set(l.series,l)
 const [year,m]=target.split('-').map(Number),last=new Date(year,m,0).getDate()
 let added=0
 for(const l of seen.values()){
  if(!l.fixed||l.amount>=0||l.date.startsWith(target))continue
  const num=Math.min(last,l.dueDay||Number(l.date.slice(-2)))
  ledger.push({...l,date:target+'-'+String(num).padStart(2,'0')})
  added++
 }
 return added
}
function moneyForm(l={},i='',expense=l.amount<0){
 const title=expense?'despesa':'entrada'
 const el=modal((i===''?'Nova ':'Editar ')+title,`<form data-form="money" class="stack" data-id="${i}" data-expense="${expense}">
 ${expense?`<div class="row">${shortcuts.map(([label],index)=>`<button type="button" data-quick="${index}">${label}</button>`).join('')}</div>`:''}
 ${select('Categoria','category',expense?expenses:incomes,group(l))}
 ${field('Descrição','name',l.name,'text','required')}
 <div class="two">${field('Valor (R$)','amount',l.amount!=null?Math.abs(l.amount):'','number','min="0.01" step=".01" required')}
 ${field('Data','date',l.date||(month===day().slice(0,7)?day():month+'-01'),'date','required')}</div>
 ${select('Forma de pagamento','method',methods,l.method)}
 ${expense?`<label class="switch"><input type="checkbox" name="fixed" ${l.fixed?'checked':''}><span></span>Despesa fixa mensal</label>`:''}
 <button class="primary">Salvar ${title}</button></form>`)
 const form=$('form',el)
 form.onclick=e=>{
  const pair=shortcuts[e.target.dataset.quick]
  if(!pair)return
  form.elements.namedItem('name').value=pair[0];form.category.value=expenses[pair[1]];form.amount.focus()
 }
}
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
 return `<div class="row spread"><h1>Caixa</h1><div class="row"><input type="month" id="month" aria-label="Mês" value="${month}"><button class="primary" data-do="addExpense">＋ Nova despesa</button><button data-do="addMoney">＋ Nova entrada</button></div></div>${stats([['Entradas',money(inc)],['Despesas',money(out)],['Lucro líquido',money(inc-out)]])}
 <div class="columns"><div class="stack"><section class="panel stack"><h2>Movimento mensal</h2><small>● Entradas　<span class="time">● Despesas</span></small>
 <svg viewBox="0 0 420 140" role="img" aria-label="Entradas e despesas dos últimos cinco meses">${bars.map(([m,a,b],i)=>`<g transform="translate(${i*84+19})"><title>${money(a)} / ${money(b)}</title>${[a,b].map((v,j)=>`<rect x="${j*23}" width="19" y="${110-98*v/max}" height="${98*v/max}" rx="4" fill="${j?'#B86B5A':'#382c27'}"/>`).join('')}<text x="20" text-anchor="middle" y="132" font-size="13">${date(m+'-01',{month:'short'})}</text></g>`).join('')}</svg>
 <div class="row filters">${['Todos','Entradas','Despesas'].map(k=>`<button class="${filter===k?'active':''}" data-do="cashFilter" data-id="${k}">${k}</button>`).join('')}</div>
 <div class="scroll">${rows.filter(l=>filter==='Todos'||(filter==='Despesas')===(l.amount<0)).map(l=>`<div class="row line spread"><div><b>${esc(l.name)}</b><small>${[date(l.date),group(l),l.method,l.fixed?'Fixa':''].filter(Boolean).map(esc).join(' · ')}</small></div><b>${money(l.amount)}</b>
 <div class="row"><button data-do="editMoney" data-id="${db.ledger.indexOf(l)}">Editar</button><button data-do="deleteMoney" data-id="${db.ledger.indexOf(l)}">Excluir</button></div></div>`).join('')||'Sem lançamentos'}</div></section>
 <section class="panel stack"><h2>Despesas por categoria</h2>${expenseSummary(rows).map(([name,v])=>`<div class="row line spread"><span>${esc(name)}</span><b>${money(v)}</b></div>`).join('')||'<small>Sem despesas neste mês.</small>'}
 <button data-do="repeatFixed">Repetir despesas fixas no mês</button></section>
 <section class="panel stack"><h2>Estoque e validade</h2><small>Alertas de rotina. Respeite primeiro a validade e as condições do fabricante.</small>${db.stock.map((v,i)=>{
 let n=age(v.opened)
 return `<button data-id="${i}" data-do="stock" class="row spread"><span>${esc(v.name)} · ${v.qty} un. ${v.qty<=v.min?'· Repor':''}</span>${v.glue?`<span class="${n>=30?'error':n>=25?'warn':''}">${n} dias ${n>=30?'· Trocar cola':n>=25?'· Atenção':''}</span><progress max="30" value="${n}"></progress>`:'Editar'}</button>`}).join('')}<button data-do="stock">＋ Insumo</button></section></div>
 <form id="cost" class="panel stack"><h2>Precificação Lash</h2><p>Simule com seus custos por sessão.</p>${select("Trabalho","costService",db.services.map(s=>[s.id,s.name]))}<div class="two">${items.map(([k,v],i)=>field(k,'v'+i,v,'number',`required min="${[1,3].includes(i)?1:0}" step=".01"`)).join('')}</div><div id="suggest" class="stack banner">${estimate(items.map(t=>t[1]))}</div><small>Estimativa antes de taxas e impostos não incluídos nos custos.</small></form></div>`
}
export function cashActions(ctx){
 document.addEventListener('change',e=>{if(e.target.name==='costService'){const s=ctx.db.services.find(s=>s.id===e.target.value);$('#cost [name=v6]').value=s.duration;$('#cost [name=v8]').value=s.price; e.target.dispatchEvent(new Event('input',{bubbles:true}))}if(e.target.id==='month'&&e.target.value){month=e.target.value;ctx.render()}})
 document.addEventListener('input',e=>{if(e.target.closest('#cost'))pop($('#suggest'),$('#cost').checkValidity()?estimate(items.map((_,i)=>+$('#cost').elements['v'+i].value)):'Complete os campos.')})
 return {
 cashFilter:id=>{filter=id;ctx.render()},
 addExpense:()=>moneyForm({},'',true),addMoney:()=>moneyForm(),
 editMoney:i=>moneyForm(ctx.db.ledger[i],i),
 deleteMoney:i=>modal('Excluir lançamento?',`<p>${esc(ctx.db.ledger[i].name)} · ${money(ctx.db.ledger[i].amount)}</p><button data-do="confirmDeleteMoney" data-id="${i}">Confirmar exclusão</button>`),
 confirmDeleteMoney:i=>ctx.save(d=>d.ledger.splice(Number(i),1),'Lançamento excluído'),
 repeatFixed:()=>ctx.save(d=>{
  if(!repeatFixed(d.ledger,month))throw Error('Não há despesas fixas novas para repetir neste mês.')
 },'Despesas fixas lançadas'),
 money:(v,f)=>ctx.save(d=>{
  const i=f.dataset.id,old=d.ledger[i]||{},expense=f.dataset.expense==='true'
  if(!v.name.trim()||!(Number(v.amount)>0))throw Error('Confira descrição e valor.')
  const record={...old,...v,amount:Number(v.amount)*(expense?-1:1),fixed:expense&&!!v.fixed}
  if(record.fixed){record.series??=crypto.randomUUID();record.dueDay=Number(v.date.slice(-2))}
  month=v.date.slice(0,7);filter='Todos'
  d.ledger[i===''?d.ledger.length:Number(i)]=record
 }),
 stock:i=>{
 let v=ctx.db.stock[i]||{opened:day(),min:1,qty:1}
 modal('Insumo',`<form data-form="supply" class="stack" data-id="${i??''}">${field('Nome','name',v.name,'text','required')}${select('Categoria','kind',['Cola','Outro'],v.glue?'Cola':'Outro')}${field('Abertura','opened',v.opened,'date',`required max="${day()}"`)}${field('Quantidade','qty',v.qty,'number','required min="0"')}${field('Mínimo','min',v.min,'number','required min="0"')}<details><summary>Lançar reposição no Caixa</summary>${field('Valor da reposição hoje (R$)','cost','','number','min="0.01" step=".01"')}${select('Pagamento','method',methods)}<small>Deixe o valor vazio para salvar apenas o estoque.</small></details><button class="primary">Salvar insumo</button></form>`)
 },
 supply:({cost,method,...v},f)=>ctx.save(d=>{
 if(Number(cost)>0){
  d.ledger.push({date:day(),amount:-Number(cost),name:'Reposição · '+v.name,category:expenses[v.kind==='Cola'?2:1],method})
  month=day().slice(0,7);filter='Todos'
 }
 d.stock[f.dataset.id||d.stock.length]={...v,glue:v.kind==='Cola',qty:+v.qty,min:+v.min}})
 }
}
