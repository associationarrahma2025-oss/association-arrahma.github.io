(() => {
  'use strict';
  const base = new URL('./', location.href);
  const form = document.getElementById('app-search'), query = document.getElementById('app-query');
  const panel = document.getElementById('app-results'), status = document.getElementById('app-search-status'), results = document.getElementById('app-matches');
  if (!form || !query || !panel || !status || !results) return;
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const trim = (s,max=200) => typeof s === 'string' ? s.replace(/\s+/g,' ').trim().slice(0,max) : '';
  const safe = path => {
    try {const u = new URL(path,base);return u.protocol===base.protocol&&u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.href:null;} catch {return null;}
  };
  const portal = 'https://arrahma-inscriptions.bluegrain32.chatgpt.site/';
  const pages = [
    ['Inscription en ligne','Portail des activités et inscriptions',portal,'inscrire inscription activité participer calendrier réservation place'],
    ['Calendrier et activités ouvertes','Activités, inscription et contact','inscriptions.html','inscriptions planning participer calendrier activité réservation'],
    ['Toutes les actions','Les fiches et projets de l’association','actions.html','fiche actions catalogue activités'],
    ['Notre association','Projet associatif et valeurs','association.html','projet association humanité identité présentation'],
    ['Actualités','Informations et vie associative','actualites.html','news événements articles annonces journal'],
    ['Documents','Brochures, affiches et supports','documents.html','pdf documents affiche brochure télécharger'],
    ['Soutenir ARRAHMA','Dons et coopération','don.html','don soutenir solidarité paypal'],
    ['Contact et demandes','Questions, idées, participation, adhésion','contact.html','contacter telephone adresse mail email adhésion bénévole intérêt'],
    ['Projets','Initiatives en construction','projets.html','projet développement idée initiative'],
    ['Témoignages','Paroles et expériences','paroles-temoignages.html','parole témoignage témoignages'],
    ['Newsletter','Recevoir les informations de l’association','newsletter.html','lettre actualité abonnements'],
    ['Projet associatif 2025–2028','Document PDF officiel','assets/documents/projet-associatif-ARRAHMA-2025-2028.pdf','projet associatif statuts valeurs'],
    ['Brochure ARRAHMA','Document PDF','assets/documents/brochure-ARRAHMA-2027.pdf','brochure présentation association'],
    ['Affiche des actions','Document PDF','assets/documents/affiche-actions-ARRAHMA-2027.pdf','actions affiche programme']
  ].map(([title,meta,path,keywords])=>({title,meta,url:path===portal?portal:safe(path),keywords,kind:'page'})).filter(x=>x.url);
  let catalogue=[], stories=[], state='loading', matches=[];
  const row = r => {
    if(!r || !/^FA\d{2,3}$/.test(r.code||'') || !/^action-fa\d{2,3}\.html$/.test(r.path||''))return null;
    const url=safe(r.path), title=trim(r.title);if(!url||!title)return null;
    return {title,meta:[r.code,trim(r.domain_label),trim(r.status_label)].filter(Boolean).join(' · '),url,kind:'action',keywords:[trim(r.public),trim(r.source_domain),trim(r.domain_label),trim(r.status_label),trim(r.fields?.['Objectifs opérationnels'],400)].filter(Boolean).join(' ')};
  };
  function render(){
    const value=query.value.trim(), words=norm(value).split(' ').filter(Boolean);
    results.replaceChildren();matches=[];panel.hidden=!words.length;if(!words.length)return;
    const phrase=norm(value), all=[...pages,...catalogue,...stories];
    matches=all.map(item=>{
      const primary=norm(item.title), meta=norm(item.meta), keywords=norm(item.keywords), hay=[primary,meta,keywords].join(' ');
      if(!words.every(w=>hay.includes(w)))return null;
      let rank=(primary===phrase?100:primary.includes(phrase)?45:0)+(meta.includes(phrase)?12:0);
      for(const w of words){if(primary.includes(w))rank+=8;else if(meta.includes(w))rank+=4;else rank+=1;}
      return {...item,rank};
    }).filter(Boolean).sort((a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,'fr')).slice(0,16);
    status.textContent=matches.length?matches.length+' résultat'+(matches.length>1?'s':'')+(state==='loading'?' · catalogue en cours de chargement':state==='offline'?' · catalogue indisponible':''):(state==='loading'?'Recherche en cours…':'Aucun résultat. Essayez un autre mot.');
    for(const item of matches){const li=document.createElement('li'), a=document.createElement('a'), detail=document.createElement('small');a.href=item.url;a.textContent=item.title;detail.textContent=item.meta;a.appendChild(detail);li.appendChild(a);results.appendChild(li);}
  }
  query.addEventListener('input',render);form.addEventListener('submit',e=>{e.preventDefault();render();if(matches.length===1)location.href=matches[0].url;else if(matches.length)results.querySelector('a')?.focus();});
  query.addEventListener('keydown',e=>{if(e.key==='Escape'){query.value='';render();}});
  document.addEventListener('arrahma-public-slides',e=>{if(!Array.isArray(e.detail))return;stories=e.detail.filter(s=>s.kind==='news').map(s=>({title:trim(s.title),meta:'Actualité · '+trim(s.category),keywords:trim(s.description,600),url:safe(s.link),kind:'news'})).filter(x=>x.url&&x.title);render();});
  async function load(){try{const r=await fetch(new URL('actions-catalogue.json',base),{cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error('catalogue');const data=await r.json();if(!Array.isArray(data))throw Error('format');catalogue=data.map(row).filter(Boolean);if(!catalogue.length)throw Error('empty');state='ready';}catch{state='offline';}finally{render();}}
  load();addEventListener('online',load);
})();
