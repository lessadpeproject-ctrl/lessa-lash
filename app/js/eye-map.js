export const presets={Boneca:[8,10,13,11,9],Gatinho:[7,9,11,12,14],Esquilo:[8,10,12,13,10],Natural:[7,9,11,10,8],'Fox Eye':[7,8,10,12,14],Wispy:[8,12,10,14,11],'Brasileiro (Y)':[8,10,12,13,12],'Egípcio (W)':[8,12,10,13,15],'Wet Look':[8,9,11,12,11]}
export const styles=Object.keys(presets)
export const curves=['J','B','C','CC','D','L','M']
export const shapes=['Amendoado','Caído/Descendente','Encapuzado','Juntos','Separados','Redondo','Pequeno/Fundo']
export const goals=['Abrir o olhar','Alongar','Levantar canto externo','Leve/Natural','Marcante/Volume']
const goalBase={
 'Abrir o olhar':{style:'Boneca',curve:'CC',thick:'0.07',why:'o comprimento maior no centro ilumina a íris e abre o olhar'},
 'Alongar':{style:'Gatinho',curve:'C',thick:'0.07',why:'o comprimento crescente para fora alonga o desenho do olhar'},
 'Levantar canto externo':{style:'Fox Eye',curve:'D',thick:'0.07',why:'mais comprimento e curvatura perto do canto externo erguem a linha do olhar'},
 'Leve/Natural':{style:'Natural',curve:'C',thick:'0.05',why:'a variação suave de comprimento acompanha os fios naturais sem pesar'},
 'Marcante/Volume':{style:'Brasileiro (Y)',curve:'D',thick:'0.07',why:'os fios em Y preenchem a linha com textura densa e marcante'}
}
const shapeRule={
 'Amendoado':{why:'o formato amendoado é equilibrado e aceita bem o efeito',avoid:'Exagerar no comprimento do canto interno.'},
 'Caído/Descendente':{min:'D',swap:{Gatinho:'Esquilo','Fox Eye':'Esquilo'},fix:z=>{z[4]=Math.min(z[4],z[3]-1);return z},why:'curvatura mais alta e pico antes do canto externo compensam a queda',avoid:'Fios longos e pouco curvados no canto externo, que pesam e acentuam a queda.'},
 'Encapuzado':{min:'D',fix:z=>z.map(n=>n+1),why:'curvatura alta e 1 mm a mais deixam os fios visíveis acima da pálpebra',avoid:'Curvaturas J ou B e fios curtos, que somem sob a pálpebra.'},
 'Juntos':{fix:z=>{z[0]--;z[1]--;z[4]++;return z},why:'concentrar o comprimento para fora afasta visualmente os olhos',avoid:'Volume e comprimento no canto interno, que aproximam ainda mais os olhos.'},
 'Separados':{swap:{'Fox Eye':'Esquilo'},fix:z=>{z[0]++;z[1]++;z[4]--;return z},why:'reforçar o canto interno e o centro aproxima visualmente os olhos',avoid:'Canto externo muito longo, que afasta ainda mais o olhar.'},
 'Redondo':{swap:{Boneca:'Gatinho'},why:'puxar o comprimento para fora equilibra o formato arredondado',avoid:'Pico alto no centro, que arredonda ainda mais o olhar.'},
 'Pequeno/Fundo':{min:'CC',thick:'0.05',fix:z=>z.map(n=>Math.min(n,12)),why:'fios mais finos e até 12 mm abrem sem sombrear o olho',avoid:'Fios muito longos ou grossos, que sombreiam e escondem o olho.'}
}
const clampZ=z=>z.map(n=>Math.max(7,Math.min(16,Math.round(n))))
// Consultor de visagismo: sugestão técnica de partida. A avaliação presencial da profissional prevalece.
export function advise(shape,goal){
 const g=goalBase[goal]||goalBase['Leve/Natural'],r=shapeRule[shape]||shapeRule.Amendoado
 const style=r.swap?.[g.style]||g.style
 const z=clampZ((r.fix||(z=>z))([...presets[style]]))
 const curve=curves[Math.max(curves.indexOf(g.curve),curves.indexOf(r.min||'J'))]
 const why=r.why[0].toUpperCase()+r.why.slice(1)+', e '+g.why+'.'
 return {shape,goal,style,z,curve,thick:r.thick||g.thick,why,avoid:r.avoid}
}
export const slugs=['boneca','gatinho','esquilo','natural','fox']
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let eyeId=0
export function gaze(z=presets.Gatinho,mirror=false){
 const clip='lash-eye-'+(++eyeId)
 const lid='M22 108Q137 9 278 93Q149 187 22 108'
 return `<svg class="eye" viewBox="0 0 300 168" aria-label="Ilustração do olhar" role="img"><g transform="${mirror?'translate(300) scale(-1 1)':''}">
 <path d="M17 88Q130 -5 285 73Q137 -17 17 88" fill="#c69c6d"/>
 <path d="${lid}" fill="#fffaf5" stroke="#9f5647" stroke-width="1.5"/>
 <defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><path d="${lid}Z"/></clipPath></defs>
 <g clip-path="url(#${clip})"><circle cx="148" cy="92" r="47" fill="#553e32"/><circle cx="148" cy="92" r="42" fill="#996a48"/>
 ${repeat(80,i=>`<path transform="rotate(${i*4.5} 148 92)" d="M148 69l${Math.sin(i)*4} -${14+5*Math.cos(3*i)}" stroke="${i%2?'#e0b278':'#513422'}" opacity=".58"/>`)}
 <circle cx="148" cy="92" r="25" fill="#221916"/><circle cx="130" cy="79" r="10" fill="#fff"/><circle cx="162" cy="111" r="4" fill="#fff"/></g>
 <path d="M22 108Q137 9 278 93Q151 22 22 108" fill="#221915"/>
 ${repeat(95,i=>{let t=i/95,x=22+230*t+26*t*t,y=108-198*t+183*t*t,l=z[Math.floor(t*5)]*(2.4+Math.cos(i*3)*.65),dx=(t-.33)*l*1.25
 return `<path d="M${x} ${y}q${dx*.4} -4 ${dx} -${l}q${-dx*.57} ${l-6} ${2-dx} ${8}" fill="#2a1c17"/>`})}
 ${repeat(24,i=>{let t=(i+5)/31;return `<path d="M${22+254*t+2*t*t} ${108+158*t-173*t*t}q0 4 ${(t-.5)*17} ${8+3*Math.sin(i)}" fill="none" stroke="#7d5644"/>`})}</g></svg>`
}
// Cartão visual do mapa desenhado em canvas 2D (sem bibliotecas). Formato 1080 × 1350.
export function drawCard(g,d,W=1080,H=1350){
 const serif='Cormorant, Georgia, serif',sans='Jakarta, Arial, sans-serif'
 g.fillStyle='#FAF6F2';g.fillRect(0,0,W,H)
 g.strokeStyle='#C69C6D';g.lineWidth=2;g.strokeRect(40,40,W-80,H-80)
 g.textAlign='left';g.fillStyle='#9F5647';g.font=`700 26px ${sans}`
 g.fillText(String(d.studio||'').toUpperCase(),96,140)
 g.fillStyle='#1E1917';g.font=`700 92px ${serif}`;g.fillText('Mapa do Olhar',92,240)
 g.fillStyle='#6B5B53';g.font=`500 34px ${sans}`;g.fillText([d.client,d.date].filter(Boolean).join('  ·  '),96,300)
 // Pad com as cinco zonas
 const ox=110,oy=360,w=860,h=430,sx=w/310,sy=h/164
 g.save();g.translate(ox,oy);g.scale(sx,sy)
 g.beginPath();g.moveTo(18,82);g.quadraticCurveTo(155,-23,292,82);g.bezierCurveTo(322,113,283,165,252,145);g.quadraticCurveTo(155,88,58,145);g.bezierCurveTo(27,165,-12,113,18,82);g.closePath()
 g.fillStyle='#fbf1e9';g.fill();g.strokeStyle='#bd8762';g.lineWidth=1.2;g.stroke()
 const y=x=>31+Math.pow((x-155)/132,2)*47
 g.setLineDash([4,3]);g.strokeStyle='#bc9074';g.lineWidth=1
 d.z.forEach((n,i)=>{const x=25+i*52;g.beginPath();g.moveTo(x,y(x));g.lineTo(x,y(x)+(i?77:48));g.stroke()})
 g.setLineDash([]);g.restore()
 g.textAlign='center';g.fillStyle='#603d31';g.font=`700 64px ${serif}`
 d.z.forEach((n,i)=>{const x=25+i*52+26;g.fillText(String(n),ox+x*sx,oy+(y(x)+52)*sy)})
 g.fillStyle='#765240';g.font=`600 24px ${sans}`;g.fillText('interno  →  externo  ·  mm',W/2,oy+h-12)
 // Ficha técnica
 const rows=[['Estilo',d.style],['Curvatura',d.curve],['Espessura',d.thick?d.thick+' mm':''],['Cola',d.glue],['Retenção',d.stars?'★'.repeat(d.stars)+'☆'.repeat(5-d.stars):''],['Formato',d.shape]].filter(r=>r[1])
 g.textAlign='left'
 rows.forEach(([k,v],i)=>{
  const col=i%2,row=Math.floor(i/2),x=96+col*456,top=870+row*118
  g.strokeStyle='#E6D8CC';g.lineWidth=2;g.beginPath();g.moveTo(x,top);g.lineTo(x+400,top);g.stroke()
  g.fillStyle='#9F5647';g.font=`700 22px ${sans}`;g.fillText(k.toUpperCase(),x,top+40)
  g.fillStyle='#1E1917';g.font=`700 44px ${serif}`;g.fillText(String(v).slice(0,26),x,top+90)
 })
 g.fillStyle='#6B5B53';g.font=`500 22px ${sans}`;g.textAlign='center'
 g.fillText(d.footer||'Ficha técnica do atendimento',W/2,H-78)
 return rows.length
}
export function pad(z,interactive=false,reverse=false){
 const list=reverse?[...z].reverse():z
 const y=x=>31+Math.pow((x-155)/132,2)*47
 return `<svg class="eye" viewBox="0 0 310 164" aria-label="Mapa do Olhar em milímetros">
 <path d="M18 82Q155 -23 292 82C322 113 283 165 252 145Q155 88 58 145C27 165 -12 113 18 82Z" fill="#fbf1e9" stroke="#bd8762"/>
 ${list.map((n,i)=>{let x=25+i*52,X=x+52
 return `<g ${interactive?`data-zone="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}, ${n} mm"`:''}><path d="M${x} ${y(x)}L${X} ${y(X)}v69L${x} ${y(x)+69}Z" fill="transparent"/><path d="M${x} ${y(x)}v${i?77:48}" stroke="#bc9074" stroke-dasharray="4 3"/><text x="${x+26}" y="${y(x+26)+48}" text-anchor="middle" font-size="22" fill="#603d31">${n}</text></g>`}).join('')}
 <text x="155" y="152" text-anchor="middle" fill="#765240" font-size="12">${reverse?'externo  →  interno':'interno  →  externo'} · mm</text></svg>`
}
