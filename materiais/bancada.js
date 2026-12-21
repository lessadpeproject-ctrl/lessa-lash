// Prévia local de agendamento. Nada é salvo no navegador ou enviado.
(() => {
 const all = s=>[...document.querySelectorAll(s)];
 const params = new URLSearchParams(location.search);
 const link=params.get('link');
 if(link) all('[data-sync="link"]').forEach(el=>el.textContent=link.trim());
 const notice=document.getElementById('notice');
 const check=()=>{
   const boxes=all('.board,.ticket,.book article,.book header,.book footer,.model,.contact');
   let bad=false;
   for(const el of boxes){
     const large=el.scrollHeight>el.clientHeight+3 || el.scrollWidth>el.clientWidth+3;
     bad=bad||large;
     el.classList.toggle('crowded',large);
   }
   if(bad) notice.textContent=' Encurte os campos que passaram da margem antes de imprimir.';
   return !bad;
 };
 document.addEventListener('input',check);
 document.fonts.ready.then(check);
 window.addEventListener('resize',check);
 document.getElementById('print').addEventListener('click',e=>{if(!check())e.stopImmediatePropagation()},true);
 const pick=document.getElementById('pick');
 if(!pick)return;
 const clear=()=>{
   all('.qr').forEach(el=>{el.querySelector('svg:not(.frame)')?.remove();el.classList.remove('ready')});
   pick.value='';notice.textContent='';
 };

 let generation=0;
 pick.onchange=async()=>{
   const file=pick.files[0];
   if(!file)return;
   let id=++generation;
   clear();
   if(!['image/png','image/jpeg'].includes(file.type)){
     notice.textContent=' Selecione o PNG do app ou uma imagem quadrada do QR Code.';return;
   }
   const src=URL.createObjectURL(file);
   const test=new Image();test.src=src;
   try{
     await test.decode();
     if(id!==generation)return;
     const w=test.naturalWidth,h=test.naturalHeight;
     if(w!==h && !(w===1200&&h===1500)){
       notice.textContent=' Use o PNG original da Lessa Lash ou o QR quadrado com a borda branca.';return;
     }
     const ns='http://www.w3.org/2000/svg';
     for(const el of all('.qr')){
       const svg=document.createElementNS(ns,'svg'),img=document.createElementNS(ns,'image');
       svg.setAttribute('viewBox',w===h?'0 0 '+w+' '+h:'190 330 820 820');
       svg.setAttribute('overflow','hidden');
       img.setAttribute('href',src);img.setAttribute('width',w);img.setAttribute('height',h);
       svg.append(img);el.append(svg);el.classList.add('ready');
     }
     notice.textContent=' Confira a borda branca e teste a leitura nas duas placas antes de imprimir.';
   }catch{notice.textContent=' Não foi possível abrir a imagem. Tente o PNG original.'}
 };
 document.getElementById('clearQR').onclick=()=>{generation++;clear()};
})();
