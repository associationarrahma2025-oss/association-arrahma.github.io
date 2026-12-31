(() => {
  'use strict';
  const base = new URL('./', location.href);
  const el = id => document.getElementById(id);
  const news = el('news');
  const controls = ['prev','next','pause'].map(el);
  const clean = s => (s || '').replace(/\s+/g,' ').trim();
  const valid = value => {
    try {const u=new URL(value,base);return u.protocol===base.protocol&&u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.href:null;}catch{return null;}
  };
  let slides=[], index=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, timer=null, inFlight=false;
  const readCards = (html,path) => {
    const doc = new DOMParser().parseFromString(html,'text/html');
    return [...doc.querySelectorAll(path==='actualites.html'?'main article.news-card':'main .news-section article.news-card')].map(card => {
      const title=clean(card.querySelector('h2,h3')?.textContent);
      const paragraphs=[...card.querySelectorAll('p')].map(p=>clean(p.textContent)).filter(t=>t.length>70);
      const link=valid(card.querySelector('a[href]')?.getAttribute('href')||path);
      const image=card.querySelector('img[src]');
      return { title, description:paragraphs[0]||'', category:clean(card.querySelector('.pill')?.textContent)||'Actualités',link:link||valid(path),picture:image?valid(image.getAttribute('src')):null, alt:clean(image?.getAttribute('alt')) };
    }).filter(s=>s.title&&s.link);
  };
  function render(){
    const s=slides[index]; if(!s)return;
    news.querySelector('.picture')?.remove();news.classList.toggle('hasimg',Boolean(s.picture));
    if(s.picture){const img=document.createElement('img');img.className='picture';img.src=s.picture;img.alt=s.alt;img.addEventListener('error',()=>{img.remove();news.classList.remove('hasimg');});news.prepend(img);}
    el('category').textContent=s.category;el('news-title').textContent=s.title;el('news-desc').textContent=s.description;
    el('news-link').href=s.link;el('news-link').textContent='Découvrir →';el('count').textContent=(index+1)+' / '+slides.length;
    controls.forEach(b=>b.disabled=slides.length<2);
  }
  function setPause(value){paused=value;el('pause').textContent=paused?'Reprendre':'Pause';el('pause').setAttribute('aria-label',paused?'Reprendre le défilement':'Mettre en pause le défilement');clearInterval(timer);if(!paused&&slides.length>1&&!document.hidden)timer=setInterval(()=>step(1),6500);}
  function step(n){if(slides.length){index=(index+n+slides.length)%slides.length;render();}}
  el('prev').onclick=()=>{step(-1);setPause(true);};el('next').onclick=()=>{step(1);setPause(true);};el('pause').onclick=()=>setPause(!paused);
  controls.forEach(b=>b.disabled=true);
  async function refresh(){
    if(inFlight)return;inFlight=true;
    try{
      const paths=['actualites.html','index.html'];
      const results=await Promise.allSettled(paths.map(async path=>{const r=await fetch(new URL(path,base),{cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return readCards(await r.text(),path);}));
      const items=results.flatMap(r=>r.status==='fulfilled'?r.value:[]);
      if(!items.length)throw Error('Aucun article');
      const unique=new Map();for(const item of items)if(!unique.has(item.title.toLocaleLowerCase('fr')))unique.set(item.title.toLocaleLowerCase('fr'),item);
      const old=slides[index]?.title;slides=[...unique.values()];index=Math.max(0,slides.findIndex(s=>s.title===old));render();setPause(paused);
      el('sync').textContent=results.every(r=>r.status==='fulfilled')?'Actualités issues du site officiel · '+slides.length+' publications':'Certaines publications ne sont pas disponibles.';
    }catch{el('sync').textContent=slides.length?'Dernières informations chargées · actualisation indisponible':'Les actualités ne sont pas disponibles. Consultez le site officiel.';}
    finally{inFlight=false;}
  }
  document.addEventListener('visibilitychange',()=>{setPause(paused);if(!document.hidden)refresh();});
  addEventListener('online',refresh);addEventListener('focus',refresh);setInterval(()=>{if(!document.hidden)refresh();},120000);refresh();
})();
