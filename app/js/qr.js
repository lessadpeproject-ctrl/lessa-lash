// Gerador de QR Code local (modo byte, correção M, versões 1 a 16). Sem bibliotecas nem APIs externas.
const ECC=[0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28]
const BLOCKS=[0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10]
const bit=(x,i)=>((x>>>i)&1)!==0
function mul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=((y>>>i)&1)*x}return z}
function divisor(degree){
 const r=Array(degree).fill(0);r[degree-1]=1;let root=1
 for(let i=0;i<degree;i++){for(let j=0;j<r.length;j++){r[j]=mul(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=mul(root,2)}
 return r
}
function remainder(data,div){
 const r=div.map(()=>0)
 for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=mul(c,f))}
 return r
}
const rawModules=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
const dataCodewords=v=>Math.floor(rawModules(v)/8)-ECC[v]*BLOCKS[v]
function alignment(v,size){
 if(v===1)return []
 const n=Math.floor(v/7)+2,step=Math.floor((v*8+n*3+5)/(n*4-4))*2,r=[6]
 for(let p=size-7;r.length<n;p-=step)r.splice(1,0,p)
 return r
}
const masks=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,x=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0]

export function qrMatrix(text){
 const bytes=[...new TextEncoder().encode(String(text))]
 let v=1
 for(;v<=16;v++)if(4+(v<10?8:16)+bytes.length*8<=dataCodewords(v)*8)break
 if(v>16)throw Error('Link longo demais para o QR Code.')
 const cap=dataCodewords(v)*8,bits=[]
 const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>>i)&1)}
 push(4,4);push(bytes.length,v<10?8:16);bytes.forEach(b=>push(b,8))
 push(0,Math.min(4,cap-bits.length));push(0,(8-bits.length%8)%8)
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2))
 for(let pad=0xec;data.length<cap/8;pad^=0xec^0x11)data.push(pad)
 // Blocos com correção de erros, intercalados.
 const nb=BLOCKS[v],el=ECC[v],raw=Math.floor(rawModules(v)/8),short=nb-raw%nb,shortLen=Math.floor(raw/nb),div=divisor(el),blocks=[]
 for(let i=0,k=0;i<nb;i++){
  const d=data.slice(k,k+shortLen-el+(i<short?0:1));k+=d.length
  const e=remainder(d,div);if(i<short)d.push(0);blocks.push(d.concat(e))
 }
 const words=[]
 for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-el||j>=short)words.push(b[i])})
 const size=v*4+17,m=Array.from({length:size},()=>Array(size).fill(false)),fn=Array.from({length:size},()=>Array(size).fill(false))
 const set=(x,y,d)=>{m[y][x]=d;fn[y][x]=true}
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  const x=cx+dx,y=cy+dy,dist=Math.max(Math.abs(dx),Math.abs(dy))
  if(x>=0&&x<size&&y>=0&&y<size)set(x,y,dist!==2&&dist!==4)
 }
 const al=alignment(v,size),last=al.length-1
 al.forEach((ax,i)=>al.forEach((ay,j)=>{
  if((i===0&&j===0)||(i===0&&j===last)||(i===last&&j===0))return
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)
 }))
 const format=mask=>{
  const d=mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537)
  const b=((d<<10)|r)^0x5412
  for(let i=0;i<=5;i++)set(8,i,bit(b,i))
  set(8,7,bit(b,6));set(8,8,bit(b,7));set(7,8,bit(b,8))
  for(let i=9;i<15;i++)set(14-i,8,bit(b,i))
  for(let i=0;i<8;i++)set(size-1-i,8,bit(b,i))
  for(let i=8;i<15;i++)set(8,size-15+i,bit(b,i))
  set(8,size-8,true)
 }
 format(0)
 if(v>=7){
  let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1f25)
  const b=(v<<12)|r
  for(let i=0;i<18;i++){const a=size-11+i%3,c=Math.floor(i/3);set(a,c,bit(b,i));set(c,a,bit(b,i))}
 }
 let i=0
 for(let right=size-1;right>=1;right-=2){
  if(right===6)right=5
  for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){
   const x=right-j,y=((right+1)&2)===0?size-1-vert:vert
   if(!fn[y][x]&&i<words.length*8){m[y][x]=bit(words[i>>>3],7-(i&7));i++}
  }
 }
 const apply=k=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&masks[k](x,y))m[y][x]=!m[y][x]}
 let best=0,score=Infinity
 for(let k=0;k<8;k++){apply(k);format(k);const p=penalty(m);if(p<score){score=p;best=k}apply(k)}
 apply(best);format(best)
 return {version:v,size,mask:best,modules:m}
}

function penalty(m){
 const n=m.length;let p=0,dark=0
 const lines=[...m,...m[0].map((_,x)=>m.map(r=>r[x]))]
 for(const line of lines){
  let run=1
  for(let i=1;i<=n;i++){if(i<n&&line[i]===line[i-1])run++;else{if(run>=5)p+=run-2;run=1}}
  const s=line.map(Number).join('')
  for(const pat of ['10111010000','00001011101'])for(let k=s.indexOf(pat);k>=0;k=s.indexOf(pat,k+1))p+=40
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(m[y][x])dark++
  if(x<n-1&&y<n-1&&m[y][x]===m[y][x+1]&&m[y][x]===m[y+1][x]&&m[y][x]===m[y+1][x+1])p+=3
 }
 return p+10*Math.floor(Math.abs(dark*20-n*n*10)/(n*n))
}

export function qrSvg(text,{color='#1E1917',background='#fff',label='QR Code do link de agendamento'}={}){
 const {size,modules}=qrMatrix(text),q=4
 let d=''
 modules.forEach((row,y)=>row.forEach((on,x)=>{if(on)d+=`M${x+q} ${y+q}h1v1h-1z`}))
 return `<svg class="qr" viewBox="0 0 ${size+q*2} ${size+q*2}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${background}"/><path d="${d}" fill="${color}"/></svg>`
}

export function drawQr(g,text,x,y,width,color='#1E1917'){
 const {size,modules}=qrMatrix(text),cell=width/(size+8)
 g.fillStyle='#fff';g.fillRect(x,y,width,width);g.fillStyle=color
 modules.forEach((row,j)=>row.forEach((on,i)=>{if(on)g.fillRect(Math.round(x+(i+4)*cell),Math.round(y+(j+4)*cell),Math.ceil(cell),Math.ceil(cell))}))
}
