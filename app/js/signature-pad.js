export function signature(canvas,prior){
 const ctx=canvas.getContext('2d')
 let active=false,ink=false,stored=prior
 if(prior){const img=new Image();img.onload=()=>{if(stored)ctx.drawImage(img,0,0)};img.src=prior}
 function point(e){let b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*canvas.width/b.width,(e.clientY-b.top)*canvas.height/b.height]}
 canvas.onpointerdown=e=>{
 if(stored){stored=null;ctx.clearRect(0,0,canvas.width,canvas.height)}
 canvas.setPointerCapture(e.pointerId);active=true;ctx.beginPath();ctx.moveTo(...point(e));ctx.strokeStyle='#2b221e';ctx.lineWidth=3;ctx.lineCap='round'
 }
 canvas.onpointermove=e=>{if(active){ctx.lineTo(...point(e));ctx.stroke();ink=true}}
 canvas.onpointerup=canvas.onpointercancel=()=>active=false
 return {clear(){stored=null;ink=false;ctx.clearRect(0,0,canvas.width,canvas.height)},value:()=>stored||(ink?canvas.toDataURL():'')}
}
export async function resize(file,max=740){
 const img=await createImageBitmap(file)
 const scale=Math.min(1,max/Math.max(img.width,img.height))
 const c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale)
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 return c.toDataURL('image/jpeg',.72)
}
