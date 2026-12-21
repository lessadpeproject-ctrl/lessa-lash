(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const main = document.querySelector('main');
  const all = s => document.querySelectorAll(s);
  const byId = id => document.getElementById(id);
  const studio = {studio: 'Lessa Lash', pro: '', insta: '', phone: '', pix: '[chave Pix]'};
  for (const key of Object.keys(studio)) {
    const value = (params.get(key) || '').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
    if (value) studio[key] = value;
  }
  if (studio.insta && !studio.insta.startsWith('@')) studio.insta = '@' + studio.insta;
  all('[data-k]').forEach(node => {
    const key = node.dataset.k;
    node.textContent = studio[key] || node.textContent;
    if (key === 'studio' && node.closest('header') && studio.studio.length > 26) node.style.fontSize = '11pt';
  });
  all('img').forEach(img => {
    const fallback = () => img.hidden = true;
    img.addEventListener('error', fallback);
    if (img.complete && !img.naturalWidth) fallback();
  });
  const scale = () => main.style.zoom = Math.min(1, document.documentElement.clientWidth / 802);
  scale();
  addEventListener('resize',scale);
  if (params.get('eco') === '1') { byId('eco').checked = true; document.body.classList.add('eco'); }
  byId('eco').onchange = e => document.body.classList.toggle('eco',e.target.checked);
  const filter = byId('shape');
  if (filter) filter.onchange = () => {
    all('.shape').forEach(el => el.classList.toggle('omit',filter.value && el.dataset.shape !== filter.value));
    if (filter.value) document.querySelector('.shape:not(.omit)').closest('.sheet').scrollIntoView();
  };
  all('.msg button').forEach(button => button.onclick = async () => {
    const p = button.closest('.msg').querySelector('p');
    try {
      await navigator.clipboard.writeText(p.textContent);
      button.textContent = 'Copiado';
    } catch {
      const sel = getSelection(); sel.selectAllChildren(p);
      button.textContent = 'Texto selecionado';
    }
    setTimeout(() => button.textContent = 'Copiar',2500);
  });
  const print = async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images,img => img.decode().catch(()=>{})));
    window.print();
  };
  byId('print').onclick = print;
  if (params.get('print') === '1') addEventListener('load',print,{once:true});
})();

