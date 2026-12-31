(function(g){'use strict';
const safeGet=(storage,key)=>{try{return storage?.getItem(key)||null}catch{return null}};
const journeyKey='roboCip:explore:student-journey.html';
const specs=[
['roboCity','🏙️ Constructor de orașe 3D','/resources/constructor-3d.html','array'],
['roboCip:rhythmPortfolio','🥁 Laboratorul ritmurilor','/resources/laborator-ritmuri.html','array'],
['roboCip:stories','🎬 Constructor de povești','/resources/constructor-povesti.html','array'],
['roboCip:steamMissions','🌍 Misiuni STEAM din viața reală','/learner.html?moduleId=programare-vizuala','array'],
['reflectionNotes','🗣️ Reflecțiile elevului','/resources/reflection-talk.html','array']
];
const individual=[
['roboCip:transform:','🔷 Mașina transformărilor','/resources/masina-transformari.html'],
['roboCip:scratchjr:','🧩 Scratch online','/resources/scratchjr-steam.html']
];
const labs=[
['pod-inteligent','🌉 Podul Inteligent'],['parghii-echilibru','⚖️ Pârghii și echilibru'],['lumina-umbre','☀️ Lumina și umbrele'],['corpuri-geometrice','📐 Corpuri geometrice']
];
function read(storage){const cards=[];for(const [key,title,url] of specs){try{const items=JSON.parse(safeGet(storage,key)||'[]');if(Array.isArray(items))for(const record of items)cards.push({key,title,url,record})}catch(e){}}
for(const [prefix,title,url] of individual)for(const age of ['7-8','8-9','9-10']){const val=safeGet(storage,prefix+age);if(val&&val.trim())cards.push({key:prefix+age,title,url,record:{age,description:val}})}
for(const [id,title] of labs)for(const age of ['7-8','8-9','9-10']){const val=safeGet(storage,'roboCip:engineering:'+id+':'+age);if(val&&val.trim())cards.push({key:id+':'+age,title,url:'/resources/'+id+'.html',record:{age,description:val}})}
try {
  const journey=JSON.parse(safeGet(storage,journeyKey)||'{}');
  if(journey && typeof journey==='object' && !Array.isArray(journey)) {
    const titles=['Jurnal de descoperire','Fișă de investigație','Plan de prototip și prezentare'];
    titles.forEach((title,stage)=>{
      const saved=journey[stage];
      if(saved && typeof saved.answer==='string' && saved.answer.trim()) {
        cards.push({key:journeyKey,title,url:'/student-journey.html?stage='+stage,record:{
          ...saved,stage,description:saved.answer,finished:saved.finished===true,
          student:typeof journey.student==='string'?journey.student:''
        }});
      }
    });
  }
} catch(e) {}

const rawSpecs=[['roboCip:parser:','Parser de propoziții','parser-propozitii',':reflection'],['roboCip:clinica:','Clinica de mesaje','clinica-mesaje',''],['roboCip:emotions:','Laborator emoții','laborator-emotii','']];
for(const [prefix,title,id,suffix]of rawSpecs)for(const age of ['7-8','8-9','9-10']){const value=safeGet(storage,prefix+age+suffix);if(value?.trim())cards.push({key:prefix+age+suffix,title,url:'/resources/'+id+'.html?age='+age,record:{age,description:value}})}
for(const [prefix,id,title]of [['satellites','sateliti-pamant','Sateliți și Pământul'],['weather','jurnal-meteo','Vremea și observațiile'],['nature','ecosisteme','Ecosisteme și biodiversitate'],['recycle','reciclare-materiale','Reciclare și materiale']])for(const age of ['7-8','8-9','9-10']){const k='roboCip:science:'+prefix+':'+age,value=safeGet(storage,k);if(value?.trim())cards.push({key:k,title,url:'/resources/'+id+'.html?age='+age,record:{age,description:value}})}
for(const age of ['7-8','8-9','9-10'])for(let i=0;i<3;i++){for(const [prefix,id,title]of [['labels','eticheteaza-lumea','Etichetează lumea'],['grid','harta-grid','Harta Grid 5×5']]){const k='roboCip:'+prefix+':'+age+':'+i,value=safeGet(storage,k);if(value?.trim())cards.push({key:k,title,url:'/resources/'+id+'.html?age='+age,record:{age,description:value}})}}
const workTitles={'creative-center':'Misiuni creative','free-sandbox':'Explorare liberă','interdisciplinar-hub':'Hub interdisciplinar','story-engine':'Povești interactive'};
for(const [id,title]of Object.entries(workTitles)){const k='roboCip:explore:'+id+'.html';try{const data=JSON.parse(safeGet(storage,k)||'{}');for(let stage=0;stage<3;stage++){const r=data?.[stage];if(r&&typeof r.answer==='string'&&r.answer.trim())cards.push({key:k,title:title+' · provocarea '+(stage+1),url:'/'+id+'.html?stage='+stage,record:{...r,description:r.answer,finished:r.finished===true}})}}catch{}}
try{for(let i=0;i<storage.length;i++){const k=storage.key(i);if(!k?.startsWith('inventopia:activity:'))continue;try{const r=JSON.parse(safeGet(storage,k)||'null');if(!r||r.version!==1||!r.id||!r.age||!r.model||!r.form)continue;const text=['storyTitle','storyText','notes','answer','reflection','q1','q2','q3'].map(id=>r.form[id]).filter(v=>typeof v==='string'&&v.trim()).join(' · ');if(!text&&!Object.keys(r.model).length)continue;const entry=typeof InventopiaCatalog==='object'&&InventopiaCatalog.resolve(r.id);cards.push({key:k,title:r.title||r.id,url:entry?InventopiaCatalog.link(entry,r.age):'/activitati.html',record:{age:r.age,date:r.updatedAt,description:text||(typeof r.model.answer==='string'&&r.model.answer.trim()?'Răspuns salvat: '+r.model.answer:'Modelul și reglajele activității sunt salvate. Redeschide misiunea pentru a continua.'),finished:r.completed===true,verified:r.verified===true}})}catch{}}}catch{}
return cards}
function flat(item){const r=item.record||{},str=(v)=>typeof v==='string'?v:'',parts=[];for(const k of ['title','description','notes','reflection','text','activity','q1','q2','q3'])if(str(r[k]).trim())parts.push(str(r[k]).trim());if(r.id)parts.push('Misiune: '+r.id);if(r.heights&&Array.isArray(r.heights))parts.push('Cuburi: '+r.heights.reduce((a,b)=>a+(Number(b)||0),0));if(r.A&&r.B)parts.push('Ritmuri A/B: '+r.A.filter(Boolean).length+'/'+r.B.filter(Boolean).length+' sunete');if(r.scenes)parts.push('Scene: '+r.scenes.length);if(r.values)parts.push('Reglajele experimentului sunt salvate.');return parts.join(' · ').slice(0,430)||'Produs salvat'}
function render(target,items) {
  target.replaceChildren();
  if(!items.length) {
    const p=document.createElement('p');
    p.textContent='Nu există încă produse salvate în acest browser sau în fișierul încărcat.';
    target.appendChild(p);
    return;
  }
  const groups=new Map();
  for(const item of items) {
    if(!groups.has(item.title)) groups.set(item.title,[]);
    groups.get(item.title).push(item);
  }
  for(const [title,group] of groups) {
    const section=document.createElement('section');
    section.className='portfolio-group';
    const h=document.createElement('h2');
    h.textContent=title+' ('+group.length+')';
    section.appendChild(h);
    const grid=document.createElement('div');
    grid.className='portfolio-grid';
    for(const item of group) {
      const r=item.record||{},card=document.createElement('article');
      card.className='portfolio-card';
      const link=document.createElement('a');
      link.href=item.url;
      link.textContent=item.title+' ↗';
      link.className='portfolio-link';
      card.appendChild(link);
      const details=document.createElement('p');
      details.textContent=flat(item);
      card.appendChild(details);
      const small=document.createElement('small');
      const meta=[r.age?'Vârsta: '+r.age:'',r.date?'Salvat: '+r.date:''].filter(Boolean);
      if(item.key===journeyKey || item.key.startsWith('inventopia:activity:') || item.key.startsWith('roboCip:explore:')) {
        if(r.student) meta.push('Explorator: '+r.student);
        meta.push('Stare: '+(r.verified?'Verificat în model':r.finished?'Finalizat':'În lucru'));
      }
      small.textContent=meta.join(' · ');
      card.appendChild(small);
      grid.appendChild(card);
    }
    section.appendChild(grid);
    target.appendChild(section);
  }
}
function exportData(){return {format:'robo-cip-portfolio-v1',exportedAt:new Date().toISOString(),items:read(localStorage)}}
function download(data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='robo-cip-portofoliu-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
g.RoboPortfolio={read,render,exportData,download,flat}
})(window);
