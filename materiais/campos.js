
// Edição temporária, somente texto. Cada cartão recebe a mesma condição.
(() => {
 const key=document.querySelector('[data-k=pix]');
 if(key && key.textContent==='[chave Pix]') key.textContent='________________________';
 const fields = document.querySelectorAll('[contenteditable]');
 const notice = document.getElementById('notice');
 function check(){
   const crowded = [...document.querySelectorAll('.sheet,article,.ticket')].some(el =>
     el.scrollHeight > el.clientHeight+2 || el.scrollWidth > el.clientWidth+2);
   notice.textContent = crowded ? ' Encurte o texto antes de imprimir. Há conteúdo fora da área.' : '';
   return !crowded;
 }
 fields.forEach(el => {
   el.spellcheck=false;
   el.addEventListener('keydown',e => {if(e.key==='Enter')e.preventDefault()});
   el.addEventListener('input',()=>{
     if(el.dataset.sync) fields.forEach(other=>{
       if(other!==el && other.dataset.sync===el.dataset.sync) other.textContent=el.textContent;
     });
     check();
   });
 });
 document.fonts.ready.then(check);
 window.addEventListener('resize',check);
 document.getElementById('print').addEventListener('click',e=>{if(!check())e.stopImmediatePropagation()},true);
})();
