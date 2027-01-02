(() => {
  'use strict';
  const base = new URL('./', location.href);
  const el = id => document.getElementById(id);
  const news = el('news');
  const controls = ['prev','next','pause'].map(el);
  const clean = s => typeof s==='string'?s.replace(/\s+/g,' ').trim():'';
  const valid = value => {
    try {const u=new URL(value,base);return u.protocol===base.protocol&&u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.href:null;}catch{return null;}
  };
  const fallbackPictures=[
    ['assets/images/bienvenue-chez-vous.webp','Montage ARRAHMA, visages floutés'],
    ['assets/documents/affiche-projet-ARRAHMA-2027.webp','Affiche publique du projet associatif'],
    ['assets/documents/affiche-actions-ARRAHMA-2027.webp','Affiche publique des actions ARRAHMA'],
    ['scene-inclusive-illustrative.webp','Illustration de rencontre collective']
  ];
  const spotlights={
    FA05:['assets/documents/affiche-aide-devoirs-ARRAHMA-2027.webp','Affiche de l’accompagnement scolaire'],
    FA20:['assets/documents/affiche-francais-ARRAHMA-2027.webp','Affiche des ateliers de français'],
    FA12:['assets/documents/affiche-orientations-ARRAHMA-2027.webp','Affiche publique des orientations associatives'],
    FA31:['assets/documents/affiche-collecte-maroc-ARRAHMA-2027.webp','Affiche publique de solidarité'],
    FA33:['assets/images/bienvenue-chez-vous.webp','Montage des activités ARRAHMA']
  };
  let slides=[], index=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, timer=null, inFlight=false;

  // Source unique : le bloc public de la page d’accueil. Aucun HTML distant injecté.
  const syncGreeting = doc => {
    const panel=el('app-voeux'); if(!panel)return;
    const sections=['il-etait-une-fois','voeux-2027'];
    const fragment=document.createDocumentFragment();
    for(const id of sections){
      const source=doc.getElementById(id); if(!source)continue;
      const title=clean(source.querySelector('h2')?.textContent);if(!title)continue;
      const article=document.createElement('article');article.style.marginBottom='24px';
      const h=document.createElement('h2');h.textContent=title;article.append(h);
      const media=source.querySelector('video source[src],video[src]');
      const url=media?valid(media.getAttribute('src')):null;
      if(url){const v=document.createElement('video');v.src=url;v.controls=true;v.playsInline=true;v.preload='metadata';v.poster=valid(source.querySelector('video')?.getAttribute('poster')|| (id==='voeux-2027'?'assets/documents/affiche-projet-ARRAHMA-2027.webp':'assets/images/bienvenue-chez-vous.webp'));v.setAttribute('aria-label',title);v.style.cssText='display:block;width:100%;max-width:420px;max-height:70vh;margin:16px auto;border-radius:12px;background:#111';article.append(v);}
      for(const p of source.querySelectorAll('p')){const t=clean(p.textContent);if(t){const n=document.createElement('p');n.textContent=t;article.append(n);}}
      fragment.append(article);
    }
    if(!fragment.childNodes.length)return;
    const key=sections.map(id=>doc.getElementById(id)?.innerHTML||'').join('|');
    if(panel.dataset.contentKey===key)return;
    panel.replaceChildren(fragment);panel.dataset.contentKey=key;panel.removeAttribute('aria-labelledby');panel.hidden=false;
  };
  // Configuration publique unique, avec conservation de l'accueil existant si indisponible.
  function syncHome(doc) {
    try {
      const cfg=JSON.parse(doc.getElementById('arrahma-app-config')?.textContent||'null');
      if(!cfg)return;
      const banner=document.querySelector('.hero img'), caption=document.querySelector('.hero-caption');
      const image=valid(cfg.banner?.image);
      if(banner&&image&&banner.src!==image)banner.src=image;
      if(caption&&clean(cfg.banner?.caption))caption.textContent=clean(cfg.banner.caption);
      const tiles=document.querySelector('.tiles');
      if(!tiles||!Array.isArray(cfg.tiles)||!cfg.tiles.length)return;
      const fragment=document.createDocumentFragment();
      for(const item of cfg.tiles){
        const href=valid(item.href)||(item.href==='https://arrahma-inscriptions.bluegrain32.chatgpt.site/'?item.href:null);
        if(!href||!clean(item.title))return;
        const a=document.createElement('a');a.className='tile';a.href=href;
        const symbol=document.createElement('span');symbol.className='symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=clean(item.symbol);
        const title=document.createElement('strong');title.textContent=clean(item.title);
        const desc=document.createElement('small');desc.textContent=clean(item.description);
        a.append(symbol,title,desc);fragment.append(a);
      }
      const key=JSON.stringify(cfg.tiles);
      if(tiles.dataset.configKey!==key){tiles.replaceChildren(fragment);tiles.dataset.configKey=key;}
    }catch(_){/* Conserver l'accueil local en cas d'erreur. */}
  }
  const readCards = (html,path) => {
    const doc = new DOMParser().parseFromString(html,'text/html');
    if(path==='index.html'){syncHome(doc);syncGreeting(doc);}
    return [...doc.querySelectorAll(path==='actualites.html'?'main article.news-card':'main .news-section article.news-card')].map(card => {
      const title=clean(card.querySelector('h2,h3')?.textContent);
      const paragraphs=[...card.querySelectorAll('p')].map(p=>clean(p.textContent)).filter(t=>t.length>70);
      const explicit=card.getAttribute('data-news-link');
      const link=valid(explicit||card.querySelector('a[href]')?.getAttribute('href')||path);
      const image=card.querySelector('img[src]');
      return { title, description:paragraphs[0]||'', category:clean(card.querySelector('.pill')?.textContent)||'Actualités',link:link||valid(path),picture:image?valid(image.getAttribute('src')):null, alt:clean(image?.getAttribute('alt')),kind:'news' };
    }).filter(s=>s.title&&s.link);
  };
  const readActions = rows => {
    if(!Array.isArray(rows))throw Error('catalogue');
    return Object.entries(spotlights).flatMap(([code,[image,alt]])=>{
      const item=rows.find(x=>x?.code===code),link=valid(item?.path);
      if(!item||!link||!clean(item.title)||!clean(item.status_label))return [];
      return [{title:clean(item.title),description:'Public concerné : '+(clean(item.public)||'à préciser')+'. Consultez la fiche pour découvrir le projet.',category:'FICHE ACTION · '+clean(item.status_label),kind:'action',link,picture:valid(image),alt}];
    });
  };
  function render(){
    const s=slides[index];if(!s)return;
    news.querySelector('.picture')?.remove();news.classList.toggle('hasimg',Boolean(s.picture));
    if(s.picture){const img=document.createElement('img');img.className='picture';img.src=s.picture;img.alt=s.alt||'Illustration ARRAHMA';img.addEventListener('error',()=>{img.remove();news.classList.remove('hasimg');});news.prepend(img);}
    el('category').textContent=s.category;el('news-title').textContent=s.title;el('news-desc').textContent=s.description;
    el('news-link').href=s.link;el('news-link').textContent=s.kind==='action'?'Voir la fiche action →':'Lire l’article →';el('news-link').setAttribute('aria-label',(s.kind==='action'?'Voir la fiche action : ':'Lire l’article : ')+s.title);el('count').textContent=(index+1)+' / '+slides.length;
    controls.forEach(b=>b.disabled=slides.length<2);
  }
  function setPause(value){paused=value;el('pause').textContent=paused?'Reprendre':'Pause';el('pause').setAttribute('aria-label',paused?'Reprendre le défilement':'Mettre en pause le défilement');clearInterval(timer);if(!paused&&slides.length>1&&!document.hidden&&!news.matches(':hover')&&!news.contains(document.activeElement))timer=setInterval(()=>step(1),6500);}
  function step(n){if(slides.length){index=(index+n+slides.length)%slides.length;render();}}
  el('prev').onclick=()=>{step(-1);setPause(paused);};el('next').onclick=()=>{step(1);setPause(paused);};el('pause').onclick=()=>setPause(!paused);
  news.addEventListener('mouseenter',()=>clearInterval(timer));news.addEventListener('mouseleave',()=>setPause(paused));news.addEventListener('focusin',()=>clearInterval(timer));news.addEventListener('focusout',()=>setTimeout(()=>setPause(paused),0));
  controls.forEach(b=>b.disabled=true);
  async function refresh(){
    if(inFlight)return;inFlight=true;
    try{
      const paths=['actualites.html','index.html','actions-catalogue.json'];
      const results=await Promise.allSettled(paths.map(async path=>{const r=await fetch(new URL(path,base),{cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return path.endsWith('.json')?readActions(await r.json()):readCards(await r.text(),path);}));
      const items=results.flatMap(r=>r.status==='fulfilled'?r.value:[]);
      if(!items.length)throw Error('Aucun article');
      const unique=new Map();for(const item of items)if(!unique.has(item.title.toLocaleLowerCase('fr')))unique.set(item.title.toLocaleLowerCase('fr'),item);
      const old=slides[index]?.title;
      const newsItems=[...unique.values()].filter(s=>s.kind==='news').map((s,i)=>s.picture?s:{...s,picture:valid(fallbackPictures[i%fallbackPictures.length][0]),alt:fallbackPictures[i%fallbackPictures.length][1]});
      const actions=[...unique.values()].filter(s=>s.kind==='action');
      const ordered=[];for(let i=0;i<Math.max(newsItems.length,actions.length);i++){if(newsItems[i])ordered.push(newsItems[i]);if(actions[i])ordered.push(actions[i]);}
      slides=ordered;index=Math.max(0,slides.findIndex(s=>s.title===old));render();setPause(paused);
      el('sync').textContent=results.every(r=>r.status==='fulfilled')?'Site officiel · '+newsItems.length+' actualités · '+actions.length+' fiches mises en avant':'Certaines informations ne sont pas disponibles.';
      document.dispatchEvent(new CustomEvent('arrahma-public-slides',{detail:slides}));
    }catch{el('sync').textContent=slides.length?'Dernières informations chargées · actualisation indisponible':'Les actualités ne sont pas disponibles. Consultez le site officiel.';}
    finally{inFlight=false;}
  }
  document.addEventListener('visibilitychange',()=>{setPause(paused);if(!document.hidden)refresh();});
  addEventListener('online',refresh);addEventListener('focus',refresh);setInterval(()=>{if(!document.hidden)refresh();},120000);refresh();
})();
