(() => {
  'use strict';
  const lists = [...document.querySelectorAll('[data-activities-list]')];
  if (!lists.length) return;
  const portal = 'https://arrahma-inscriptions.bluegrain32.chatgpt.site';
  // Les séances sont saisies en heure civile de Paris, sans décalage ISO.
  const parisTime = value => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value); if (!m) return new Date(value).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'}); return new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}); };
  const fallback = (list, text) => { list.replaceChildren(); const p=document.createElement('p'); p.className='activity-empty';p.textContent=text;list.appendChild(p);const a=document.createElement('a');a.href=portal;a.textContent='Ouvrir l’espace activités ↗';a.className='text-link';list.appendChild(a); };
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),9000);
  fetch(portal+'/api/activities',{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal}).then(async response=>{
    if(!response.ok)throw Error();const items=await response.json();if(!Array.isArray(items))throw Error();
    lists.forEach(list=>{list.replaceChildren();if(!items.length){fallback(list,'Les prochaines activités se préparent. Aucune inscription n’est ouverte pour le moment.');return;}
      let rendered=0;items.forEach(item=>{if(!item||typeof item.title!=='string'||!/^[a-zA-Z0-9-]{20,64}$/.test(item.id)||!Number.isFinite(Date.parse(item.starts_at)))return;const card=document.createElement('article');card.className='scheduled-activity';const category=document.createElement('span');category.className='eyebrow';category.textContent=item.category;const title=document.createElement('h3');title.textContent=item.title;const details=document.createElement('p');details.textContent=parisTime(item.starts_at)+' · heure de Paris\n'+item.place;const description=document.createElement('p');description.textContent=item.description;const link=document.createElement('a');link.className='button button-primary';link.href=portal+'/inscription?activite='+encodeURIComponent(item.id);const queued=item.waitlist_open===1||item.waitlist_open===true;link.textContent=queued?'Rejoindre la liste d’attente':'S’inscrire à cette activité';if(queued){const note=document.createElement('p');note.className='small-note';note.textContent='Liste d’attente ouverte · demande non confirmée';card.append(category,title,details,description,note,link);}else card.append(category,title,details,description,link);list.appendChild(card);rendered++;});if(!rendered)fallback(list,'Les prochaines activités se préparent. Consultez l’espace activités pour les informations à jour.');
    });
  }).catch(()=>lists.forEach(list=>fallback(list,'Les activités ne peuvent pas être affichées ici pour le moment. Retrouvez-les dans l’espace activités.'))).finally(()=>clearTimeout(timer));
})();
