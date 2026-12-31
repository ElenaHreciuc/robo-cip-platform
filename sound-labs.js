/* Inventopia: eight editable sound workshops, using local models and user-started audio. */
(function () {
  'use strict';
  const M=window.InventopiaSoundModel,A=window.InventopiaActivity;
  if(!M||!A)return;
  const $=id=>document.getElementById(id),id=document.body.dataset.sound;
  const soundNames={paper:'Hârtie',water:'Picături',wind:'Vânt',steps:'Pași',door:'Ușă',robot:'Robot',bell:'Clopoțel',none:'Tăcere',custom:'Înregistrarea mea'};
  const places={forest:'Pădure',city:'Oraș',home:'Acasă',space:'Spațiu'};
  const actors={robot:'🤖',child:'🧒',bird:'🐦',cat:'🐈'};
  const moods={calm:'Liniștită',energy:'Energică',wonder:'Misterioasă'};
  const zones=[['curte','Curte','🌳'],['coridor','Coridor','🚪'],['clasa','Clasă','🏫'],['biblioteca','Bibliotecă','📚'],['atelier','Atelier','🛠️'],['gradina','Grădină','🌼']];
  const data={
    'studiou-efecte-sonore':{title:'Studioul de efecte sonore',intro:'Construiește o secvență din sunete, obiecte și pauze. Alege când începe fiecare efect și cât durează.',goals:['Construiește trei efecte din cel puțin două surse.','Construiește patru efecte și lasă o pauză între două dintre ele.','Construiește cinci efecte, o pauză și două intensități diferite.']},
    'povestea-care-se-aude':{title:'Povestea care se aude',intro:'Regizează scene și potrivește sunetul cu acțiunea personajului.',goals:['Creează două scene cu replici și efecte sonore.','Creează trei scene și schimbă momentul unui efect sonor.','Creează patru scene și un final alternativ pe care îl poți reda.']},
    'desene-care-canta':{title:'Desene care cântă',intro:'Desenează o partitură grafică: timpul curge de la stânga la dreapta, iar poziția pe verticală arată înălțimea sunetului.',goals:['Așază patru sunete și cel puțin o pauză.','Folosește trei înălțimi și compară două versiuni.','Construiește un motiv de patru pași, repetă-l și compară două versiuni.']},
    'depaneaza-orchestra':{title:'Depanează orchestra',intro:'Mai întâi prezici greșeala, apoi asculți, repari și compari cu modelul. Toate loviturile au aceeași înălțime.',goals:['Repară pauza schimbată într-o secvență de opt pași.','Repară cele două schimbări din secvență.','Repară cele trei schimbări și explică regula repetiției.']},
    'detectivul-ecoului':{title:'Detectivul ecoului',intro:'Un ecou repetă un sunet după o întârziere. Explorează o peșteră virtuală și separă întârzierea de înălțimea sunetului.',goals:['Ascultă un ecou și identifică ce se repetă.','Compară două întârzieri ale aceluiași sunet.','Compară două variante și explică distanța estimată până la suprafața care reflectă sunetul.']},
    'harta-sonora':{title:'Harta sonoră a școlii',intro:'Așază sunete pe hartă, compară pauza cu timpul orei și propune un loc mai liniștit.',goals:['Alege sunete pentru trei locuri și marchează un loc liniștit.','Construiește ambele variante ale hărții: pauză și oră.','Compară ambele variante și propune o schimbare pentru un loc mai liniștit.']},
    'robotul-cu-reactii-sonore':{title:'Robotul cu reacții sonore',intro:'Programează semnale pentru evenimentele unui joc și testează regulile „dacă… atunci…”.',goals:['Alege trei semnale și testează un eveniment.','Asociază semnale distincte cu evenimentele și testează-le pe toate.','Testează regulile și descrie ce ai schimbat după ce un coleg a încercat jocul.']},
    'povestea-ta-melodia-mea':{title:'Povestea ta – Melodia mea',intro:'Scrie o poveste de 250 de cuvinte și creează melodia ei. Ascultă cvinta Do–Sol, urmărește partitura și compară variantele.',goals:['Scrie 250 de cuvinte, alege trei momente și generează o melodie Do–Sol. Poți lucra în două sesiuni.','Scrie 250 de cuvinte, creează melodia și compară două variante.','Scrie 250 de cuvinte, compară două variante și explică rolul cvintei și al unei pauze sau durate.']}
  };
  if(!data[id])return;
  const level=()=>Math.max(0,['7-8','8-9','9-10'].indexOf(A.age));
  const el=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
  const b=(parent,text,fn,name)=>{const n=el('button',text,parent);n.type='button';if(name)n.id=name;n.addEventListener('click',fn);return n;};
  function field(parent,label,name,type,value,fn,limits={}) {
    if(parent.classList.contains('editor-grid'))parent=el('div',null,parent);
    el('label',label,parent).htmlFor=name;
    const n=el(type==='textarea'?'textarea':'input',null,parent);n.id=name;if(type!=='textarea')n.type=type;n.value=value;
    for(const [k,v]of Object.entries(limits))n.setAttribute(k,String(v));
    n.addEventListener('input',()=>{stop();fn(n.value,n);});
    if(type==='number')n.addEventListener('change',()=>{n.value=M.clamp(n.value,Number(limits.min??0),Number(limits.max??1000));fn(n.value,n);});return n;
  }
  function select(parent,label,name,value,options,fn) {
    if(parent.classList.contains('editor-grid'))parent=el('div',null,parent);
    el('label',label,parent).htmlFor=name;const n=el('select',null,parent);n.id=name;
    for(const [value,text]of Object.entries(options)){const o=el('option',text,n);o.value=value;}
    n.value=value;n.addEventListener('change',()=>{stop();fn(n.value);});return n;
  }
  function message(text,good=false){$('feedback').textContent=text;$('feedback').className='feedback '+(good?'good':'');}
  function dirty(){if(A.record){A.record.checks={};A.record.verified=false;A.record.completed=false;A.persist();}}
  const choose=(value,options,fallback)=>Object.hasOwn(options,value)?value:fallback;
  const text=(v,max=600)=>typeof v==='string'?v.slice(0,max):'';
  function blankScene(){return {title:'',text:'',place:'forest',actor:'robot',action:'walk',sound:'steps',duration:4,cue:1};}
  function initial() {
    const common={volume:35};
    if(id==='studiou-efecte-sonore')return {...common,events:[],custom:null};
    if(id==='povestea-care-se-aude')return {...common,scenes:[blankScene(),blankScene()],alternative:''};
    if(id==='desene-care-canta')return {...common,grid:Array(16).fill(null),pitch:60,tempo:90,versionA:null};
    if(id==='depaneaza-orchestra'){const broken=debugTarget().slice();for(const i of [3,0,6].slice(0,level()+1))broken[i]=!broken[i];return {...common,pattern:broken,prediction:''};}
    if(id==='detectivul-ecoului')return {...common,delay:.5,repeats:2,decay:45,versionA:null,answer:''};
    if(id==='harta-sonora'){const maps={};for(const mode of ['break','lesson'])maps[mode]=Object.fromEntries(zones.map(([key])=>[key,{sound:'none',level:25,quiet:false}]));return {...common,maps,mode:'break',selected:'curte',proposal:''};}
    if(id==='robotul-cu-reactii-sonore')return {...common,rules:[{event:'help',sound:'none',caption:'',icon:'🤖'},{event:'found',sound:'none',caption:'',icon:'🤖'},{event:'obstacle',sound:'none',caption:'',icon:'🤖'}],tested:[],peer:''};
    return {...common,title:'',story:'',passages:['','',''],moods:['calm','energy','calm'],mode:'discover',tempo:84,instrument:'sine',variant:0,notes:[],source:'',versionA:null};
  }
  function normalize(saved) {
    const d=initial();if(!saved||typeof saved!=='object')return d;
    d.volume=M.clamp(saved.volume,5,70,35);
    if(id==='studiou-efecte-sonore'){
      d.events=(Array.isArray(saved.events)?saved.events:[]).slice(0,12).filter(x=>x&&typeof x==='object').map(x=>({sound:choose(x.sound,soundNames,'paper'),at:M.clamp(x.at,0,30),duration:M.clamp(x.duration,.15,4,.7),level:M.clamp(x.level,5,100,45)}));
      if(saved.custom&&typeof saved.custom.data==='string'&&saved.custom.data.length<190000&&/^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(saved.custom.data))d.custom={name:text(saved.custom.name,100),data:saved.custom.data};
    }else if(id==='povestea-care-se-aude'){
      d.scenes=(Array.isArray(saved.scenes)?saved.scenes:d.scenes).slice(0,6).filter(s=>s&&typeof s==='object').map(s=>{const duration=M.clamp(s.duration,2,8,4);return {title:text(s.title,80),text:text(s.text,600),place:choose(s.place,places,'forest'),actor:choose(s.actor,actors,'robot'),action:choose(s.action,{walk:1,jump:1,wait:1},'walk'),sound:choose(s.sound,soundNames,'steps'),duration,cue:M.clamp(s.cue,0,duration-.15,1)};});d.alternative=text(saved.alternative,600);
    }else if(id==='desene-care-canta'){
      if(Array.isArray(saved.grid)&&saved.grid.length===16)d.grid=saved.grid.map(v=>Object.hasOwn(M.names,v)?Number(v):null);
      d.pitch=Object.hasOwn(M.names,saved.pitch)?Number(saved.pitch):60;d.tempo=M.clamp(saved.tempo,50,140,90);
      if(Array.isArray(saved.versionA)&&saved.versionA.length===16)d.versionA=saved.versionA.map(v=>Object.hasOwn(M.names,v)?Number(v):null);
    }else if(id==='depaneaza-orchestra'){
      if(Array.isArray(saved.pattern)&&saved.pattern.length===8)d.pattern=saved.pattern.map(Boolean);d.prediction=text(saved.prediction,600);
    }else if(id==='detectivul-ecoului'){
      d.delay=M.clamp(saved.delay,.2,2,.5);d.repeats=M.clamp(saved.repeats,1,4,2);d.decay=M.clamp(saved.decay,15,65,45);d.answer=text(saved.answer,30);
      if(saved.versionA&&typeof saved.versionA==='object')d.versionA={delay:M.clamp(saved.versionA.delay,.2,2,.5),repeats:M.clamp(saved.versionA.repeats,1,4,2),decay:M.clamp(saved.versionA.decay,15,65,45)};
    }else if(id==='harta-sonora'){
      for(const mode of ['break','lesson'])for(const [key]of zones){const s=saved.maps?.[mode]?.[key];if(s&&typeof s==='object')d.maps[mode][key]={sound:choose(s.sound,soundNames,'none'),level:M.clamp(s.level,5,70,25),quiet:s.quiet===true};}
      d.mode=saved.mode==='lesson'?'lesson':'break';d.selected=zones.some(z=>z[0]===saved.selected)?saved.selected:'curte';d.proposal=text(saved.proposal,600);
    }else if(id==='robotul-cu-reactii-sonore'){
      d.rules=d.rules.map((r,i)=>({...r,sound:choose(saved.rules?.[i]?.sound,soundNames,'none'),caption:text(saved.rules?.[i]?.caption,100),icon:choose(saved.rules?.[i]?.icon,{'🤖':1,'🟢':1,'🛑':1,'💡':1,'⭐':1},'🤖')}));d.tested=Array.isArray(saved.tested)?[...new Set(saved.tested.filter(t=>d.rules.some(r=>r.event===t)))]:[];d.peer=text(saved.peer,600);
    }else{
      d.title=text(saved.title,100);d.story=text(saved.story,24000);d.passages=[0,1,2].map(i=>text(saved.passages?.[i],6000));d.moods=[0,1,2].map(i=>choose(saved.moods?.[i],moods,d.moods[i]));d.mode=saved.mode==='explore'?'explore':'discover';d.tempo=M.clamp(saved.tempo,50,140,84);d.instrument=saved.instrument==='triangle'?'triangle':'sine';d.variant=M.clamp(saved.variant,0,10000,0);d.notes=M.scoreValid(saved.notes)?M.clone(saved.notes):[];d.source=text(saved.source,50000);
      if(saved.versionA&&M.scoreValid(saved.versionA.notes))d.versionA={notes:M.clone(saved.versionA.notes),tempo:M.clamp(saved.versionA.tempo,50,140,84),instrument:saved.versionA.instrument==='triangle'?'triangle':'sine',story:text(saved.versionA.story,24000)};
    }
    return d;
  }
  let state=initial(),ctx=null,master=null,nodes=[],timers=[],run=0;
  function later(fn,seconds){const token=run;const t=setTimeout(()=>{if(token===run)fn();},Math.max(0,seconds)*1000);timers.push(t);}
  function stop(){run++;for(const t of timers)clearTimeout(t);timers=[];for(const n of nodes){try{n.stop();}catch{}}nodes=[];document.querySelectorAll('.playing').forEach(n=>n.classList.remove('playing'));document.querySelectorAll('.timeline span.active,.tone-grid button.active,.stage.active').forEach(n=>n.classList.remove('active','walking'));if($('soundStatus'))$('soundStatus').textContent='Redarea este oprită.';}
  async function audio(){
    const Constructor=window.AudioContext||window.webkitAudioContext;
    if(!Constructor)throw Error('Acest browser nu oferă redare audio. Poți continua editarea și exporta partitura.');
    if(!ctx){ctx=new Constructor();master=ctx.createGain();master.connect(ctx.destination);}
    master.gain.value=state.volume/100*.24;
    if(ctx.state==='suspended')await ctx.resume();
    if(ctx.state!=='running')throw Error('Sunetul nu a pornit. Încearcă din nou butonul Ascultă.');return ctx;
  }
  function tone(at,duration,midi=60,wave='sine',gain=.75){
    const t=ctx.currentTime+at,osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.type=wave;osc.frequency.value=440*Math.pow(2,(midi-69)/12);
    const end=t+Math.max(.06,duration);amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(gain,t+.012);amp.gain.setValueAtTime(gain,Math.max(t+.012,end-.035));amp.gain.linearRampToValueAtTime(.0001,end);
    osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(end+.01);nodes.push(osc);osc.onended=()=>{osc.disconnect();amp.disconnect();};
  }
  function noise(at,duration,filterType,freq,gain){
    const t=ctx.currentTime+at,source=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter();
    const size=Math.ceil(ctx.sampleRate*duration),buffer=ctx.createBuffer(1,size,ctx.sampleRate),channel=buffer.getChannelData(0);for(let i=0;i<size;i++)channel[i]=(Math.random()*2-1)*Math.pow(1-i/size,.5);
    source.buffer=buffer;filter.type=filterType;filter.frequency.value=freq;source.connect(filter);filter.connect(amp);amp.connect(master);amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(gain,t+.015);amp.gain.linearRampToValueAtTime(.0001,t+duration);source.start(t);source.stop(t+duration);nodes.push(source);source.onended=()=>{source.disconnect();filter.disconnect();amp.disconnect();};
  }
  async function customBuffer(){if(!state.custom)return null;const raw=atob(state.custom.data.split(',')[1]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return ctx.decodeAudioData(bytes.buffer);}
  function effect(kind,at=0,duration=.7,level=50,buffer=null){
    const gain=M.clamp(level,0,100,50)/100;
    if(kind==='none')return;
    if(kind==='custom'){if(!buffer)return;const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=buffer;s.connect(a);a.connect(master);a.gain.value=gain;s.start(ctx.currentTime+at,0,Math.min(duration,buffer.duration));nodes.push(s);s.onended=()=>{s.disconnect();a.disconnect();};return;}
    if(kind==='water'){for(let t=0;t<duration;t+=.28)tone(at+t,Math.min(.13,duration-t),84,'sine',gain*.6);}
    else if(kind==='steps'){for(let t=0;t<duration;t+=.32)noise(at+t,Math.min(.09,duration-t),'lowpass',250,gain);}
    else if(kind==='paper'){for(let t=0;t<duration;t+=.16)noise(at+t,Math.min(.13,duration-t),'highpass',2200,gain*.55);}
    else if(kind==='wind')noise(at,duration,'lowpass',650,gain*.75);
    else if(kind==='door'){noise(at,Math.min(.2,duration),'lowpass',360,gain);if(duration>.25)tone(at+.2,duration-.2,43,'triangle',gain*.35);}
    else if(kind==='bell')tone(at,duration,88,'sine',gain*.65);
    else tone(at,duration,55,'triangle',gain*.5);
  }
  async function playEffects(events,total,caption,visual){
    stop();const token=run;
    try{
      await audio();let buffer=null;if(events.some(e=>e.sound==='custom')){buffer=await customBuffer();if(!buffer)throw Error('Adaugă mai întâi propria înregistrare în Studioul de efecte sonore.');}
      if(token!==run)return;
      const start=.06;for(const e of events){effect(e.sound,start+e.at,e.duration,e.level??50,buffer);later(()=>{if($('soundStatus'))$('soundStatus').textContent=e.label||soundNames[e.sound];visual?.(e);},start+e.at);}
      $('soundStatus').textContent=caption||'Ascultă secvența.';later(()=>{$('soundStatus').textContent='Redarea s-a încheiat. Poți modifica și compara.';document.querySelectorAll('.stage,.timeline span,.tone-grid button').forEach(n=>n.classList.remove('active','walking'));},start+total+.15);
    }catch(error){if(token===run)message(error.message);}
  }
  function playNotes(notes,tempo,instrument='sine',prefix='score'){
    stop();const token=run;
    return audio().then(()=>{if(token!==run)return;const events=M.timed(notes,tempo);for(const n of events){if(n.midi!==null)tone(.06+n.at,n.duration,n.midi,instrument);later(()=>{document.querySelectorAll('.note.playing,.tone-grid button.active').forEach(x=>x.classList.remove('playing','active'));const node=$(prefix+'-'+n.index);node?.classList.add(prefix==='score'?'playing':'active');$('soundStatus').textContent=n.midi===null?'Pauză':M.names[n.midi]+' · '+n.beats+' '+(n.beats===1?'timp':'timpi');},.06+n.at);}const end=events.at(-1);later(()=>{$('soundStatus').textContent='Redarea s-a încheiat.';document.querySelectorAll('.note.playing,.tone-grid button.active').forEach(x=>x.classList.remove('playing','active'));},.1+(end?end.at+end.duration:0));}).catch(e=>{if(token===run)message(e.message);});
  }
  function playback(parent){const row=el('div',null,parent,'row play-controls');b(row,'Oprește',stop,'stop');el('label','Volum',row).htmlFor='volume';const range=el('input',null,row);range.id='volume';range.type='range';range.min='5';range.max='70';range.value=state.volume;range.style.maxWidth='180px';range.addEventListener('input',()=>{state.volume=Number(range.value);if(master)master.gain.value=state.volume/100*.24;});el('p','Sunetul pornește numai la apăsarea unui buton. Poți urmări și indicațiile vizuale.',parent,'small');el('p','Pregătit pentru ascultare.',parent).id='soundStatus';}
  function sourceOptions(custom=false){return Object.fromEntries(Object.entries(soundNames).filter(([k])=>k!=='custom'||custom));}
  function drawEffects(root){
    el('h2','Secvența mea de efecte',root);el('p','Timpul de început se măsoară de la pornirea secvenței. Poți lăsa spații de tăcere sau suprapune efecte.',root,'hint');
    const rows=el('div',null,root);if(!state.events.length)el('p','Adaugă primul efect și construiește o secvență proprie.',rows,'empty');
    state.events.forEach((s,i)=>{const card=el('section',null,rows,'scene-card');el('h3','Efectul '+(i+1),card);const grid=el('div',null,card,'editor-grid');select(grid,'Sursa','sound-'+i,s.sound,sourceOptions(!!state.custom),v=>{s.sound=v;});field(grid,'Începe la secunda','at-'+i,'number',s.at,v=>{s.at=M.clamp(v,0,30);},{min:0,max:30,step:.25});field(grid,'Durata (secunde)','duration-'+i,'number',s.duration,v=>{s.duration=M.clamp(v,.15,4,.7);},{min:.15,max:4,step:.05});field(card,'Intensitatea efectului (%)','gain-'+i,'range',s.level,v=>{s.level=M.clamp(v,5,100);},{min:5,max:100});const row=el('div',null,card,'row');b(row,'Ascultă efectul '+(i+1),()=>playEffects([{...s,at:0}],s.duration));b(row,'Elimină efectul '+(i+1),()=>{stop();state.events.splice(i,1);draw();});});
    const controls=el('div',null,root,'row play-controls');b(controls,'Adaugă efect',()=>{if(state.events.length>=12)return message('Poți folosi cel mult 12 efecte.');state.events.push({sound:'paper',at:state.events.length?Math.min(30,Math.max(...state.events.map(s=>s.at+s.duration))+.5):0,duration:.7,level:45});draw();},'addEffect');b(controls,'Ascultă secvența',()=>{if(!state.events.length)return message('Adaugă mai întâi un efect.');playEffects(state.events,Math.max(...state.events.map(s=>s.at+s.duration)),'Ascultă secvența ta.');},'play');
    const own=el('details',null,root);el('summary','Folosește o înregistrare proprie',own);el('p','Poți încărca un fișier audio propriu de maximum 128 KB. Înregistrarea se păstrează în copia de lucru de pe acest dispozitiv.',own,'small');
    const file=field(own,'Fișierul meu audio','customFile','file','',()=>{}, {accept:'audio/*'});
    file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;if(f.size>131072||!f.type.startsWith('audio/'))return message('Alege un fișier audio de maximum 128 KB.');try{const reader=new FileReader();reader.onload=async()=>{let decoder;try{const Constructor=window.AudioContext||window.webkitAudioContext;if(!Constructor)throw Error('Audio indisponibil');decoder=new Constructor();await decoder.decodeAudioData(await f.arrayBuffer());state.custom={name:f.name,data:String(reader.result)};draw();dirty();message('Înregistrarea este disponibilă în lista surselor sonore.',true);}catch{message('Fișierul nu poate fi redat în acest browser. Alege un alt format audio.');}finally{decoder?.close();}};reader.onerror=()=>message('Înregistrarea nu a putut fi citită.');reader.readAsDataURL(f);}catch{message('Înregistrarea nu a putut fi încărcată.');}});
    if(state.custom)el('p','Înregistrare disponibilă: '+state.custom.name,own);
    playback(root);
  }
  function drawScenes(root){
    el('h2','Scenariul și sunetele mele',root);el('p','Un efect începe la momentul ales în interiorul scenei. Replicile și simbolurile rămân vizibile și fără sunet.',root,'hint');
    const stage=el('div',null,root,'stage');stage.id='sceneStage';el('span','🤖',stage,'actor').id='sceneActor';el('p','Povestea ta va apărea aici.',stage).id='sceneCaption';
    const timeline=el('div',null,root,'timeline');let cursor=0;
    state.scenes.forEach((s,i)=>{const chip=el('span',(i+1)+' · '+cursor+'–'+(cursor+s.duration)+' s',timeline);chip.id='scene-time-'+i;cursor+=s.duration;
      const card=el('section',null,root,'scene-card');el('h3','Scena '+(i+1),card);
      field(card,'Titlul scenei','sceneTitle-'+i,'text',s.title,v=>{s.title=v.slice(0,80);},{maxlength:80});field(card,'Ce se întâmplă? Replica sau descrierea','sceneText-'+i,'textarea',s.text,v=>{s.text=v.slice(0,600);},{maxlength:600,rows:2});
      const grid=el('div',null,card,'editor-grid');select(grid,'Decor','place-'+i,s.place,places,v=>{s.place=v;});select(grid,'Personaj','actor-'+i,s.actor,Object.fromEntries(Object.entries(actors).map(([k,v])=>[k,v+' '+({robot:'Robot',child:'Copil',bird:'Pasăre',cat:'Pisică'}[k])])),v=>{s.actor=v;});select(grid,'Acțiune','action-'+i,s.action,{walk:'Se deplasează',jump:'Sare',wait:'Așteaptă'},v=>{s.action=v;});
      select(grid,'Efect sonor','effect-'+i,s.sound,sourceOptions(),v=>{s.sound=v;});field(grid,'Durata scenei (s)','sceneDuration-'+i,'number',s.duration,v=>{s.duration=M.clamp(v,2,8,4);s.cue=Math.min(s.cue,s.duration-.15);$('sceneCue-'+i).max=String(s.duration-.15);$('sceneCue-'+i).value=s.cue;updateSceneTimes();},{min:2,max:8,step:.5});field(grid,'Efectul începe după (s)','sceneCue-'+i,'number',s.cue,v=>{s.cue=M.clamp(v,0,s.duration-.15,1);},{min:0,max:s.duration-.15,step:.25});
      const row=el('div',null,card,'row');b(row,'Ascultă scena '+(i+1),()=>playStory(false,[i]));if(i)b(row,'Mută scena '+(i+1)+' mai devreme',()=>{[state.scenes[i-1],state.scenes[i]]=[state.scenes[i],state.scenes[i-1]];draw();});if(i<state.scenes.length-1)b(row,'Mută scena '+(i+1)+' mai târziu',()=>{[state.scenes[i+1],state.scenes[i]]=[state.scenes[i],state.scenes[i+1]];draw();});b(row,'Elimină scena '+(i+1),()=>{if(state.scenes.length<=1)return message('Păstrează cel puțin o scenă.');state.scenes.splice(i,1);draw();});
    });
    const row=el('div',null,root,'row play-controls');b(row,'Adaugă scenă',()=>{if(state.scenes.length>=6)return message('Poți construi cel mult șase scene.');state.scenes.push(blankScene());draw();},'addScene');b(row,'Redă povestea',()=>playStory(false),'play');
    field(root,'Un final alternativ: ce se schimbă în ultima scenă?','alternative','textarea',state.alternative,v=>{state.alternative=v.slice(0,600);},{maxlength:600,rows:2});b(root,'Redă cu finalul alternativ',()=>{if(!state.alternative.trim())return message('Scrie mai întâi un final alternativ.');playStory(true);},'playAlternative');playback(root);
  }
  function playStory(alternative,indices=state.scenes.map((_,i)=>i)){
    const events=[];let cursor=0;
    for(const i of indices){const scene=state.scenes[i],caption=alternative&&i===state.scenes.length-1?state.alternative:scene.text;
      events.push({sound:'none',at:cursor,duration:.1,scene:i,start:true,label:scene.title||'Scena '+(i+1),caption});events.push({sound:scene.sound,at:cursor+scene.cue,duration:Math.min(.9,scene.duration-scene.cue),scene:i,label:'Scena '+(i+1)+' · '+soundNames[scene.sound]});cursor+=scene.duration;
    }
    playEffects(events,cursor,'Povestea începe.',e=>{if(!e.start)return;const s=state.scenes[e.scene],stage=$('sceneStage');stage.dataset.place=s.place;stage.className='stage'+(s.action==='wait'?'':' active')+(s.action==='walk'?' walking':'');$('sceneActor').textContent=actors[s.actor];$('sceneCaption').textContent=e.caption||s.title||'Scena '+(e.scene+1);document.querySelectorAll('.timeline span').forEach(n=>n.classList.remove('active'));$('scene-time-'+e.scene)?.classList.add('active');});
  }
  function updateSceneTimes(){let at=0;state.scenes.forEach((s,i)=>{const chip=$('scene-time-'+i);if(chip)chip.textContent=(i+1)+' · '+at+'–'+(at+s.duration)+' s';at+=s.duration;});}
  function svgNode(markup,parent){const holder=el('div',null,parent);holder.innerHTML=markup;return holder.querySelector('svg');}
  function gridNotes(grid){return grid.map((midi,index)=>({midi,beats:1,bar:Math.floor(index/4),section:0}));}
  function drawDrawing(root){
    el('h2','Desenez sunetele',root);el('p','Atinge cercurile pentru a alege note. Un pas reprezintă o pătrime; fiecare coloană goală este o pauză. Sus = sunet mai înalt. Volumul se reglează separat.',root,'hint');
    const width=850,left=55,step=48;let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 250" width="850" role="group" aria-label="Partitură grafică, șaisprezece pași și cinci înălțimi"><rect width="850" height="250" fill="white"/>';
    for(const [row,midi]of [67,65,64,62,60].entries()){const y=35+row*36;svg+='<text x="5" y="'+(y+5)+'" font-size="15" fill="#37556c">'+M.names[midi]+'</text><line x1="45" y1="'+y+'" x2="835" y2="'+y+'" stroke="#d5e0ec"/>';for(let i=0;i<16;i++){const selected=state.grid[i]===midi;svg+='<circle id="draw-'+i+'-'+midi+'" data-step="'+i+'" data-midi="'+midi+'" cx="'+(left+i*step)+'" cy="'+y+'" r="11" fill="'+(selected?'#6556a2':'#f0f5fa')+'" stroke="'+(selected?'#46357d':'#a8c0d3')+'" tabindex="0" role="button" aria-pressed="'+selected+'" aria-label="Pasul '+(i+1)+', '+M.names[midi]+'"/>';}}
    const points=state.grid.map((midi,i)=>midi===null?null:(left+i*step)+','+(35+[67,65,64,62,60].indexOf(midi)*36));let segment=[];for(const p of [...points,null]){if(p)segment.push(p);else{if(segment.length>1)svg+='<polyline points="'+segment.join(' ')+'" fill="none" stroke="#9d8ec1" stroke-width="2" pointer-events="none"/>';segment=[];}}
    for(let i=0;i<16;i++)svg+='<text x="'+(left+i*step)+'" y="218" text-anchor="middle" font-size="12" fill="#46617b">'+(i+1)+'</text>';svg+='<text x="430" y="244" text-anchor="middle" font-size="13" fill="#46617b">Timpul →</text></svg>';
    const wrap=el('div',null,root,'score-scroll');const graph=svgNode(svg,wrap);graph.id='graphicScore';graph.style.minWidth=width+'px';
    const changePoint=n=>{const i=Number(n.dataset.step),midi=Number(n.dataset.midi),name=n.id;state.grid[i]=state.grid[i]===midi?null:midi;stop();draw();$(name)?.focus?.();dirty();};
    graph.querySelectorAll('[data-step]').forEach(n=>{n.addEventListener('click',()=>changePoint(n));n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();changePoint(n);}});});
    const sequence=el('div',null,root,'tone-grid');state.grid.forEach((midi,i)=>{const n=b(sequence,(i+1)+': '+(midi===null?'pauză':M.names[midi]),()=>{state.grid[i]=null;draw();},'grid-'+i);n.setAttribute('aria-label','Șterge sunetul de la pasul '+(i+1));});
    const row=el('div',null,root,'row play-controls');b(row,'Ascultă desenul',()=>playNotes(gridNotes(state.grid),state.tempo,'sine','grid'),'play');b(row,'Repetă primii patru pași',()=>{state.grid=Array.from({length:16},(_,i)=>state.grid[i%4]);draw();},'repeatMotif');b(row,'Golește desenul',()=>{state.grid=Array(16).fill(null);draw();},'clearDrawing');
    field(root,'Tempo (pulsații pe minut)','tempo','range',state.tempo,v=>{state.tempo=M.clamp(v,50,140,90);$('tempoValue').textContent=state.tempo+' BPM';},{min:50,max:140});el('p',state.tempo+' BPM',root).id='tempoValue';
    const compare=el('div',null,root,'comparison');el('h3','Compar două desene',compare);b(compare,'Păstrează ca varianta A',()=>{state.versionA=state.grid.slice();draw();},'keepA');if(state.versionA){el('p','Varianta A este păstrată. Modifică desenul pentru varianta B.',compare);b(compare,'Ascultă varianta A',()=>playNotes(gridNotes(state.versionA),state.tempo,'sine','previous'));}
    b(root,'Descarcă desenul (.svg)',()=>window.InventopiaStore.download($('graphicScore').outerHTML,'Inventopia_desen_sonor.svg','image/svg+xml'),'exportDrawing');playback(root);
  }
  function debugTarget(){return [[true,false,true,false,true,false,true,false],[true,true,false,false,true,true,false,false],[true,false,true,true,true,false,true,true]][level()];}
  function playPattern(pattern){playEffects(pattern.flatMap((on,i)=>on?[{sound:'robot',at:i*.4,duration:.12,level:45,label:'Pasul '+(i+1)+': lovitură'}]:[{sound:'none',at:i*.4,duration:.12,label:'Pasul '+(i+1)+': pauză'}]),pattern.length*.4,'Compară loviturile și pauzele.',e=>{document.querySelectorAll('.tone-grid button.active').forEach(n=>n.classList.remove('active'));const i=Math.round(e.at/.4);$('pattern-'+i)?.classList.add('active');});}
  function drawDebug(root){
    el('h2','Atelierul de depanare',root);const target=debugTarget();el('p','Model: '+target.map(v=>v?'●':'—').join(' ')+' · ● = lovitură, — = pauză.',root,'hint');
    b(root,'Ascultă modelul',()=>playPattern(target),'playTarget');field(root,'Predicția mea: unde cred că este greșeala?','prediction','textarea',state.prediction,v=>{state.prediction=v.slice(0,600);},{maxlength:600,rows:2});
    el('h3','Secvența pe care o repar',root);const grid=el('div',null,root,'tone-grid');state.pattern.forEach((on,i)=>{const n=b(grid,(i+1)+': '+(on?'● sunet':'— pauză'),()=>{state.pattern[i]=!state.pattern[i];draw();},'pattern-'+i);n.setAttribute('aria-pressed',String(on));});
    b(root,'Ascultă secvența mea',()=>playPattern(state.pattern),'play');el('p','Schimbă numai pașii diferiți. Compară cu modelul și explică regula pe care ai găsit-o.',root);playback(root);
  }
  function drawEcho(root){
    el('h2','Peștera ecoului',root);const stage=el('div',null,root,'stage');el('span','⛰️',stage,'actor');el('p','Sunet inițial → reflecție → ecou',stage);
    field(root,'Întârzierea unui ecou (secunde)','delay','range',state.delay,v=>{state.delay=M.clamp(v,.2,2,.5);echoInfo();},{min:.2,max:2,step:.1});field(root,'Numărul de ecouri','repeats','range',state.repeats,v=>{state.repeats=Math.round(M.clamp(v,1,4,2));echoInfo();},{min:1,max:4,step:1});field(root,'Intensitatea fiecărui ecou față de cel anterior (%)','decay','range',state.decay,v=>{state.decay=M.clamp(v,15,65,45);echoInfo();},{min:15,max:65});el('p','',root,'hint').id='echoInfo';
    const play=s=>playEffects(Array.from({length:s.repeats+1},(_,i)=>({sound:'robot',at:i*s.delay,duration:.12,level:70*Math.pow(s.decay/100,i),label:i?'Ecoul '+i:'Sunetul inițial'})),s.repeats*s.delay+.2,'Ascultă: aceeași înălțime, momente diferite.');
    const row=el('div',null,root,'row play-controls');b(row,'Ascultă ecoul',()=>play(state),'play');b(row,'Păstrează ca varianta A',()=>{state.versionA={delay:state.delay,repeats:state.repeats,decay:state.decay};draw();},'keepA');if(state.versionA){b(row,'Ascultă varianta A',()=>play(state.versionA));el('p','A: '+state.versionA.delay+' s · Acum: '+state.delay+' s. Schimbă întârzierea și compară.',root,'comparison').id='echoCompare';}
    select(root,'Ce reprezintă ecoul?','echoAnswer',state.answer,{'':'Alege explicația',repeat:'Același sunet repetat după o întârziere',higher:'Un sunet care devine mai înalt',faster:'Un sunet interpretat mai repede'},v=>{state.answer=v;});playback(root);echoInfo();
  }
  function echoInfo(){const p=$('echoInfo');if(!p)return;p.textContent='Întârziere: '+Number(state.delay).toFixed(1)+' s · '+state.repeats+' ecouri.';if(level()===2)p.textContent+=' În modelul idealizat, d = v × t ÷ 2 ≈ '+(343*state.delay/2).toFixed(1)+' m până la suprafață. Folosim v ≈ 343 m/s, pentru aer la aproximativ 20 °C; sunetul parcurge drumul dus–întors.';if($('echoCompare')&&state.versionA)$('echoCompare').textContent='A: '+state.versionA.delay+' s · Acum: '+state.delay+' s. Schimbă întârzierea și compară.';}
  function drawMap(root){
    el('h2','Peisajul sonor al școlii',root);const row=el('div',null,root,'row');for(const [mode,label]of [['break','În pauză'],['lesson','În timpul orei']]){const n=b(row,label,()=>{state.mode=mode;draw();});n.setAttribute('aria-pressed',String(state.mode===mode));}
    const map=el('div',null,root,'map-grid');for(const [key,name,icon]of zones){const s=state.maps[state.mode][key],n=b(map,'',()=>{state.selected=key;draw();},'zone-'+key);n.setAttribute('aria-pressed',String(state.selected===key));el('b',icon,n);el('span',name,n);el('small',(s.quiet?'Loc liniștit · ':'')+soundNames[s.sound],n);}
    const current=state.maps[state.mode][state.selected],name=zones.find(z=>z[0]===state.selected)[1];el('h3','Editez: '+name,root);select(root,'Sunetul locului','zoneSound',current.sound,sourceOptions(),v=>{current.sound=v;draw();});field(root,'Nivel relativ de redare (%)','zoneLevel','range',current.level,v=>{current.level=M.clamp(v,5,70,25);},{min:5,max:70});el('p','Nivelul este o alegere de redare, nu o măsurare în decibeli.',root,'small');
    const label=el('label',null,root),quiet=el('input',null,label);quiet.type='checkbox';quiet.id='quiet';quiet.checked=current.quiet;el('span','Marchez acest loc ca liniștit',label);quiet.addEventListener('change',()=>{current.quiet=quiet.checked;draw();});
    b(root,'Ascultă locul selectat',()=>playEffects([{sound:current.sound,at:0,duration:1,level:current.level,label:name+' · '+soundNames[current.sound]}],1));b(root,'Explorează harta sonoră',()=>{const events=zones.map(([key,name],i)=>({...state.maps[state.mode][key],at:i*1.25,duration:1,label:name+' · '+soundNames[state.maps[state.mode][key].sound],zone:key}));playEffects(events,7.5,'Explorează locurile pe rând.',e=>{document.querySelectorAll('.map-grid .playing').forEach(n=>n.classList.remove('playing'));$('zone-'+e.zone)?.classList.add('playing');});},'play');
    field(root,'Cum aș face un loc mai potrivit pentru lectură sau lucru?','proposal','textarea',state.proposal,v=>{state.proposal=v.slice(0,600);},{maxlength:600,rows:3});playback(root);
  }
  const eventNames={help:'Robotul cere ajutor',found:'Robotul găsește un obiect',obstacle:'Robotul întâlnește un obstacol'};
  function resetTrials(){state.tested=[];if($('testedEvents'))$('testedEvents').textContent='Reguli testate: 0/3.';}
  function drawRobot(root){
    el('h2','Regulile jocului meu',root);el('p','Inventează semnale pentru acest joc. Asociază fiecărui sunet un simbol și un mesaj, apoi roagă un coleg să le încerce.',root,'hint');
    for(const [i,r]of state.rules.entries()){const card=el('section',null,root,'rule-row');el('h3','DACĂ: '+eventNames[r.event],card);select(card,'ATUNCI redă','ruleSound-'+i,r.sound,sourceOptions(),v=>{r.sound=v;resetTrials();});select(card,'Afișează simbolul','ruleIcon-'+i,r.icon,{'🤖':'🤖 Robot','🟢':'🟢 Cerc verde','🛑':'🛑 Stop','💡':'💡 Idee','⭐':'⭐ Stea'},v=>{r.icon=v;resetTrials();});field(card,'Mesajul afișat','ruleCaption-'+i,'text',r.caption,v=>{r.caption=v.slice(0,100);resetTrials();},{maxlength:100});}
    const stage=el('div',null,root,'stage');el('span','🤖',stage,'actor').id='robotIcon';el('p','Apasă un eveniment pentru a testa regula.',stage).id='robotCaption';
    const row=el('div',null,root,'row play-controls');for(const r of state.rules)b(row,'Testează: '+eventNames[r.event],()=>{if(r.sound==='none'||!r.caption.trim())return message('Alege un sunet și scrie mesajul acestei reguli.');if(!state.tested.includes(r.event))state.tested.push(r.event);$('robotIcon').textContent=r.icon;$('robotCaption').textContent=r.caption;playEffects([{sound:r.sound,at:0,duration:.7,label:eventNames[r.event]+' → '+r.caption}],.7);$('testedEvents').textContent='Reguli testate: '+state.tested.length+'/3.';},'test-'+r.event);
    el('p','Reguli testate: '+state.tested.length+'/3.',root).id='testedEvents';field(root,'Ce a înțeles colegul și ce am schimbat?','peer','textarea',state.peer,v=>{state.peer=v.slice(0,600);},{maxlength:600,rows:3});playback(root);
  }
  function sourceKey(){return JSON.stringify({story:state.story,passages:state.passages,moods:state.moods,mode:state.mode,variant:state.variant});}
  function splitStory(){const words=state.story.trim().split(/\s+/).filter(Boolean);if(words.length<3)return false;const one=Math.ceil(words.length/3);state.passages=[words.slice(0,one).join(' '),words.slice(one,one*2).join(' '),words.slice(one*2).join(' ')];return true;}
  function renderScore(notes,parent,prefix='score'){
    let markup='<svg xmlns="http://www.w3.org/2000/svg" class="score-svg" viewBox="0 0 840 400" role="group" aria-label="Partitura melodiei, opt măsuri în cheia Sol și măsura patru pătrimi"><rect width="840" height="400" fill="white"/><text x="12" y="18" font-size="15" fill="#253f67">'+M.escape((state.title||'Melodia mea').slice(0,75))+'</text>';
    const width=177,start=105;let index=0;
    for(let row=0;row<2;row++){
      const top=72+row*170;
      for(let k=0;k<5;k++)markup+='<line x1="12" x2="822" y1="'+(top+k*12)+'" y2="'+(top+k*12)+'" stroke="#344b62" stroke-width="1"/>';
      markup+='<text x="19" y="'+(top+49)+'" class="clef" font-size="68" fill="#243b53">𝄞</text><text x="74" y="'+(top+21)+'" font-size="24" fill="#243b53">4</text><text x="74" y="'+(top+45)+'" font-size="24" fill="#243b53">4</text>';
      for(let col=0;col<4;col++){
        const bar=row*4+col,x=start+col*width;markup+='<line x1="'+x+'" x2="'+x+'" y1="'+top+'" y2="'+(top+48)+'" stroke="#344b62"/><text x="'+(x+3)+'" y="'+(top-7)+'" font-size="11" fill="#526b80">'+(bar+1)+'</text>';
        const section=bar===0?'Început':bar===2?'Întâmplare':bar===6?'Final':'';if(section)markup+='<text x="'+(x+30)+'" y="'+(top-7)+'" font-size="12" fill="#6852a5">'+section+'</text>';
        let beat=0;const local=[];
        for(const n of notes.filter(n=>n.bar===bar)){
          const nx=x+22+beat/4*(width-24),ny=top+60-([60,62,64,65,67].indexOf(n.midi))*6;
          const label=n.midi===null?'Pauză':M.names[n.midi],duration=n.beats===1?'pătrime':n.beats===2?'doime':'notă întreagă';
          markup+='<g class="note" id="'+prefix+'-'+index+'" data-index="'+index+'" role="button" tabindex="0" aria-label="Măsura '+(bar+1)+', '+label+', '+n.beats+' '+(n.beats===1?'timp':'timpi')+'"><title>'+label+' · '+duration+' · '+n.beats+' '+(n.beats===1?'timp':'timpi')+'</title>';
          if(n.midi===null){
            if(n.beats===4)markup+='<rect class="head" x="'+(nx-6)+'" y="'+(top+12)+'" width="13" height="5" fill="#243b53"/>';
            else if(n.beats===2)markup+='<rect class="head" x="'+(nx-6)+'" y="'+(top+19)+'" width="13" height="5" fill="#243b53"/>';
            else markup+='<path class="head" d="M'+(nx+2)+' '+(top+11)+' l-5 9 8 8 -7 5 q-5 7 3 10 q-12-2-8-10 l6-5 -7-8z" fill="#243b53"/>';
          }else{
            if(n.midi===60)markup+='<line x1="'+(nx-11)+'" x2="'+(nx+11)+'" y1="'+ny+'" y2="'+ny+'" stroke="#243b53"/>';
            markup+='<ellipse class="head" cx="'+nx+'" cy="'+ny+'" rx="'+(n.beats===4?8:6)+'" ry="4.3" transform="rotate(-20 '+nx+' '+ny+')" fill="'+(n.beats===1?'#243b53':'white')+'" stroke="#243b53" stroke-width="1.7"/>';
            if(n.beats!==4)markup+='<line x1="'+(nx+5)+'" x2="'+(nx+5)+'" y1="'+ny+'" y2="'+(ny-34)+'" stroke="#243b53" stroke-width="1.4"/>';
          }
          markup+='<text class="note-label" x="'+nx+'" y="'+(top+88)+'" text-anchor="middle" font-size="12" fill="#42617a">'+label+'</text></g>';
          local.push({n,x:nx,y:ny});beat+=n.beats;index++;
        }
        if(bar===0&&local[0]?.n.midi!==null&&local[1]?.n.midi!==null&&Math.abs(local[0]?.n.midi-local[1]?.n.midi)===7){const x1=local[0].x,x2=local[1].x,y=top-26;markup+='<path class="fifth-link" d="M'+x1+' '+(y+6)+' Q'+((x1+x2)/2)+' '+(y-10)+' '+x2+' '+(y+6)+'" fill="none" stroke="#6852a5" stroke-width="2"/><text x="'+((x1+x2)/2)+'" y="'+(y-4)+'" text-anchor="middle" font-size="11" fill="#6852a5">cvintă</text>';}
      }
      markup+='<line x1="813" x2="813" y1="'+top+'" y2="'+(top+48)+'" stroke="#344b62"/>';
      if(row===1)markup+='<line x1="819" x2="819" y1="'+top+'" y2="'+(top+48)+'" stroke="#344b62" stroke-width="4"/>';
    }
    markup+='</svg>';const svg=svgNode(markup,parent);svg.id=prefix+'Svg';
    svg.querySelectorAll('[data-index]').forEach(n=>{const show=()=>inspectNote(Number(n.dataset.index));n.addEventListener('click',show);n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}});});return svg;
  }
  function inspectNote(index){
    const n=state.notes[index];if(!n)return;const description=(n.midi===null?'Pauză':M.names[n.midi])+': '+n.beats+' '+(n.beats===1?'timp':'timpi')+' în măsura '+(n.bar+1)+'.';$('noteInfo').textContent=description;
    const controls=$('noteControls');controls.replaceChildren();select(controls,'Schimbă sunetul acestei note','selectedNote',n.midi===null?'rest':String(n.midi),{60:'Do',62:'Re',64:'Mi',65:'Fa',67:'Sol',rest:'Pauză'},v=>{n.midi=v==='rest'?null:Number(v);const scroll=$('scoreWrap').scrollLeft;draw();$('scoreWrap').scrollLeft=scroll;inspectNote(index);dirty();});
    b(controls,'Ascultă numai acest element',()=>playNotes([n],state.tempo,state.instrument,'isolated'));
  }
  function syncStory(){
    const count=M.countWords(state.story);if($('wordCount'))$('wordCount').textContent=count+' / 250 de cuvinte'+(count===250?' · ținta este atinsă':count<250?' · mai sunt '+(250-count):' · redu cu '+(count-250));
    if($('printStory'))$('printStory').textContent=state.story;
    if($('scoreStatus'))$('scoreStatus').textContent=state.notes.length?(state.source===sourceKey()?'Partitura corespunde poveștii și alegerilor curente.':'Povestea sau momentele s-au schimbat. Generează din nou melodia pentru a le include.'):'Generează melodia pentru a vedea partitura.';
  }
  function syncComparison(){if($('compareInfo')&&state.versionA)$('compareInfo').textContent='A: '+state.versionA.tempo+' BPM · B: '+state.tempo+' BPM. Modifică tempoul, instrumentul sau notele și compară.';}
  function drawMelody(root){
    el('h2','1. Povestea ta',root);el('p','Construiește un început, o întâmplare și un final. Titlul nu intră în cele 250 de cuvinte. Poți salva ciorna și continua într-o altă sesiune.',root,'hint');
    field(root,'Titlul poveștii','storyTitle','text',state.title,v=>{state.title=v.slice(0,100);const title=$('scoreSvg')?.querySelector('text');if(title)title.textContent=(state.title||'Melodia mea').slice(0,75);},{maxlength:100});
    field(root,'Povestea mea: 250 de cuvinte','storyText','textarea',state.story,v=>{state.story=v.slice(0,24000);syncStory();},{maxlength:24000,rows:11});el('p','',root,'counter').id='wordCount';el('p','',root,'print-story').id='printStory';
    const support=el('details',null,root);el('summary','Întrebări care mă ajută să scriu',support);const list=el('ol',null,support,'step-list');for(const t of ['Cine este personajul și unde începe aventura?','Ce își dorește și ce obstacol întâlnește?','Ce încearcă, cine îl ajută și ce se schimbă?','Cum se încheie întâmplarea și ce descoperă personajul?'])el('li',t,list);
    el('h2','2. Trei momente, trei alegeri muzicale',root);el('p','Tu alegi atmosfera. Generatorul folosește reguli muzicale și alegerile tale; nu stabilește automat emoțiile poveștii.',root);
    b(root,'Împarte textul în trei fragmente de lucru',()=>{if(!splitStory())return message('Scrie mai întâi câteva propoziții.');draw();},'splitStory');
    const grid=el('div',null,root,'editor-grid');for(let i=0;i<3;i++){const card=el('section',null,grid,'scene-card');el('h3',['Început · 2 măsuri','Întâmplare · 4 măsuri','Final · 2 măsuri'][i],card);field(card,'Fragmentul ales','passage-'+i,'textarea',state.passages[i],v=>{state.passages[i]=v.slice(0,6000);syncStory();},{maxlength:6000,rows:4});select(card,'Atmosfera dorită','mood-'+i,state.moods[i],moods,v=>{state.moods[i]=v;syncStory();});}
    el('h2','3. Melodia mea',root);const settings=el('div',null,root,'editor-grid');select(settings,'Explorez sunetele','melodyMode',state.mode,{discover:'Descopăr cvinta: Do și Sol',explore:'Îmbogățesc: Do, Re, Mi, Fa, Sol'},v=>{state.mode=v;syncStory();});select(settings,'Instrument sintetizat','instrument',state.instrument,{sine:'Sunet rotund (sinus)',triangle:'Sunet de claviatură (triunghiular)'},v=>{state.instrument=v;});field(settings,'Tempo (BPM)','tempo','number',state.tempo,v=>{state.tempo=M.clamp(v,50,140,84);syncComparison();},{min:50,max:140,step:1});
    const row=el('div',null,root,'row play-controls');b(row,'Generează melodia',()=>{
      if(M.countWords(state.story)<10)return message('Scrie cel puțin câteva propoziții pentru a experimenta; produsul final va avea 250 de cuvinte.');
      if(state.passages.some(p=>!p.trim()))splitStory();state.variant++;state.notes=M.melody(state.story+'|'+state.passages.join('|'),state);state.source=sourceKey();draw();message('Melodia este creată. Ascultă și explorează partitura.',true);
    },'generate');b(row,'Ascultă melodia',()=>{if(!state.notes.length)return message('Generează mai întâi melodia.');playNotes(state.notes,state.tempo,state.instrument);},'play');
    el('p','',root,'hint').id='scoreStatus';
    if(state.notes.length){
      el('h2','4. Partitura mea',root);el('p','Atinge o notă sau o pauză pentru explicații, ascultare și schimbarea sunetului. Duratele sunt păstrate, astfel încât fiecare măsură să aibă patru timpi.',root,'small');const score=el('div',null,root,'score-scroll');score.id='scoreWrap';renderScore(state.notes,score);el('p','Alege un element din partitură.',root,'hint').id='noteInfo';el('div',null,root).id='noteControls';
      const exports=el('div',null,root,'row no-print');b(exports,'Descarcă partitura (.svg)',()=>window.InventopiaStore.download($('scoreSvg').outerHTML,'Inventopia_partitura.svg','image/svg+xml'),'exportScore');b(exports,'Descarcă MusicXML',()=>window.InventopiaStore.download(M.musicXML(state.notes,state.title,state.tempo),'Inventopia_melodia_mea.musicxml','application/vnd.recordare.musicxml+xml'),'exportXML');b(exports,'Descarcă melodia (.wav)',()=>{const url=URL.createObjectURL(new Blob([M.wav(state.notes,state.tempo,state.instrument)],{type:'audio/wav'})),link=el('a',null,document.body);link.href=url;link.download='Inventopia_melodia_mea.wav';link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);},'exportWav');b(exports,'Tipărește povestea și partitura',()=>window.print(),'printScore');
    }
    const compare=el('section',null,root,'comparison');el('h3','5. Compar două variante',compare);b(compare,'Păstrează melodia ca varianta A',()=>{if(!state.notes.length||state.source!==sourceKey())return message('Generează mai întâi melodia pentru povestea curentă.');state.versionA={notes:M.clone(state.notes),tempo:state.tempo,instrument:state.instrument,story:state.story};draw();},'keepA');if(state.versionA){el('p','A: '+state.versionA.tempo+' BPM · B: '+state.tempo+' BPM. Modifică tempoul, instrumentul sau notele și compară.',compare).id='compareInfo';b(compare,'Ascultă varianta A',()=>playNotes(state.versionA.notes,state.versionA.tempo,state.versionA.instrument,'previous'),'playA');}
    drawTheory(root);playback(root);syncStory();
  }
  function drawTheory(root){
    const section=el('section',null,root);el('h2','Descopăr explicațiile muzicale',section);const grid=el('div',null,section,'theory-grid');const facts={
      'Cvinta perfectă':'Do–Sol este o cvintă perfectă: numărăm cinci trepte, Do–Re–Mi–Fa–Sol, iar distanța este de șapte semitonuri. Poți asculta notele una după alta. Cele cinci note Do, Re, Mi, Fa, Sol sunt aici un fragment de gamă, nu o gamă pentatonică.',
      'Portativul și cheia Sol':'Portativul are cinci linii și patru spații. Cheia Sol indică nota Sol de pe a doua linie, numărată de jos. Poziția unei note arată înălțimea sunetului; intensitatea se reglează separat.',
      'Măsura 4/4':'În această piesă, fiecare măsură are patru timpi, iar pătrimea valorează un timp. Barele de măsură separă grupurile de patru timpi.',
      'Durata notelor':'În măsura 4/4: pătrimea are un timp, doimea doi timpi, iar nota întreagă patru timpi. Durata în secunde se schimbă odată cu tempoul.',
      'Pauza':'Pauza reprezintă tăcerea pentru o durată precisă. Are aceeași importanță ritmică precum un sunet. În poveste, poate lăsa timp pentru așteptare sau pentru o schimbare de scenă.',
      'Tempo și intensitate':'Tempoul arată viteza pulsațiilor și se exprimă aici în BPM, pulsații pe minut. Intensitatea arată cât de încet sau puternic redăm. Un sunet mai înalt nu este automat mai puternic.'
    };for(const [title,description]of Object.entries(facts))b(grid,title,()=>{$('theoryInfo').textContent=description;},'theory-'+Object.keys(facts).indexOf(title));el('p','Atinge un concept pentru a-l explora.',section,'hint').id='theoryInfo';b(section,'Ascultă numai cvinta Do–Sol',()=>playNotes([{midi:60,beats:2},{midi:67,beats:2}],state.tempo||84,'sine','interval'),'playFifth');
  }
  function validate(){
    const l=level(),reflection=$('notes').value.trim();let ok=false,why='';let kind='self';
    if(id==='studiou-efecte-sonore'){
      const ns=state.events.filter(s=>s.sound!=='none'&&(s.sound!=='custom'||state.custom));const ordered=ns.slice().sort((a,b)=>a.at-b.at);let end=0,pause=false;for(const [i,e]of ordered.entries()){if(i&&e.at-end>=.2)pause=true;end=Math.max(end,e.at+e.duration);}
      ok=ns.length>=3+l&&new Set(ns.map(s=>s.sound)).size>=2&&(l===0||pause)&&(l<2||new Set(ns.map(s=>s.level)).size>=2);why='Folosește '+(3+l)+' efecte din două surse'+(l?', o pauză între efecte':'')+(l===2?' și două intensități diferite':'')+'.';
    }else if(id==='povestea-care-se-aude'){
      ok=state.scenes.length>=2+l&&state.scenes.every(s=>s.text.trim().length>2)&&state.scenes.some(s=>s.sound!=='none')&&(l<1||state.scenes.some(s=>s.cue!==1))&&(l<2||state.alternative.trim().length>10);why='Completează '+(2+l)+' scene cu texte și efecte'+(l?', modifică momentul unui efect':'')+(l===2?' și scrie un final alternativ':'')+'.';
    }else if(id==='desene-care-canta'){
      const pitches=state.grid.filter(v=>v!==null),repeat=state.grid.every((v,i)=>v===state.grid[i%4]);ok=pitches.length>=4&&pitches.length<16&&(l===0||new Set(pitches).size>=3&&state.versionA&&JSON.stringify(state.grid)!==JSON.stringify(state.versionA))&&(l<2||repeat);why='Folosește cel puțin patru sunete și o pauză'+(l?', trei înălțimi și două variante diferite':'')+(l===2?'; repetă motivul de patru pași':'')+'.';
    }else if(id==='depaneaza-orchestra'){
      kind='automatic';ok=state.prediction.trim().length>=3&&state.pattern.every((v,i)=>v===debugTarget()[i])&&(l<2||reflection.length>=12);why='Notează predicția și compară fiecare pas cu modelul'+(l===2?'; explică și regula repetiției':'')+'.';
    }else if(id==='detectivul-ecoului'){
      kind='automatic';ok=state.answer==='repeat'&&(l===0||state.versionA&&state.delay!==state.versionA.delay)&&(l<2||reflection.length>=12);why='Alege explicația corectă a ecoului'+(l?' și compară două întârzieri diferite':'')+(l===2?'; explică rezultatul modelului de distanță':'')+'.';
    }else if(id==='harta-sonora'){
      const valid=mode=>{const points=Object.values(state.maps[mode]);return points.filter(p=>p.sound!=='none'||p.quiet).length>=3&&points.some(p=>p.quiet&&(p.sound==='none'||p.level<=20));};ok=valid(state.mode)&&(l===0||valid('break')&&valid('lesson')&&JSON.stringify(state.maps.break)!==JSON.stringify(state.maps.lesson))&&(l<2||state.proposal.trim().length>=12);why='Completează trei locuri și un loc liniștit'+(l?' în ambele variante, cu cel puțin o diferență între ele':'')+(l===2?'; adaugă propunerea ta':'')+'. Un loc marcat liniștit are tăcere sau un nivel de redare de cel mult 20%.';
    }else if(id==='robotul-cu-reactii-sonore'){
      ok=state.rules.every(r=>r.sound!=='none'&&r.caption.trim())&&state.tested.length>=(l?3:1)&&(l===0||new Set(state.rules.map(r=>r.sound)).size===3)&&(l<2||state.peer.trim().length>=12);why='Completează cele trei reguli și testează '+(l?'toate evenimentele, folosind sunete distincte':'un eveniment')+(l===2?'; descrie și testul cu un coleg':'')+'.';
    }else{
      const normalizeText=s=>s.trim().replace(/\s+/g,' '),story=normalizeText(state.story),versionDifferent=state.versionA&&state.versionA.story===state.story&&(JSON.stringify(state.versionA.notes)!==JSON.stringify(state.notes)||state.versionA.tempo!==state.tempo||state.versionA.instrument!==state.instrument);
      ok=M.countWords(state.story)===250&&state.title.trim()&&state.passages.every(p=>p.trim()&&story.includes(normalizeText(p)))&&M.scoreValid(state.notes)&&M.hasFifth(state.notes)&&state.source===sourceKey()&&(l===0||versionDifferent)&&(l<2||reflection.length>=20);why='Păstrează exact 250 de cuvinte, un titlu, trei fragmente din poveste și o partitură actualizată cu cel puțin o cvintă'+(l?'; compară două variante ale aceleiași povești':'')+(l===2?' și explică alegerile muzicale':'')+'.';
    }
    if(ok)why=kind==='self'?'Cerințele de construcție sunt îndeplinite. Produsul este completat pentru revizuire; povestea, expresivitatea și explicația se discută cu profesorul.':'Cerințele modelului sunt îndeplinite. Explicația ta se discută cu profesorul.';
    message(why,!!ok);return {ok:!!ok,kind,step:0,total:1};
  }
  function draw(){
    stop();const d=data[id];$('activityTitle').textContent=d.title;$('activityIntro').textContent=d.intro;$('level').textContent=A.age.replace('-','–')+' ani · '+d.goals[level()];document.querySelectorAll('[data-age]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.age===A.age)));
    const root=$('workspace');root.replaceChildren();const renderers={'studiou-efecte-sonore':drawEffects,'povestea-care-se-aude':drawScenes,'desene-care-canta':drawDrawing,'depaneaza-orchestra':drawDebug,'detectivul-ecoului':drawEcho,'harta-sonora':drawMap,'robotul-cu-reactii-sonore':drawRobot,'povestea-ta-melodia-mea':drawMelody};renderers[id](root);
  }
  $('restart').addEventListener('click',()=>{if(!window.confirm('Reiei această activitate? Varianta de lucru de la această vârstă va fi înlocuită. Poți exporta mai întâi din panoul de salvare.'))return;state=initial();$('notes').value='';draw();dirty();message('Ai o nouă variantă de lucru.');});
  window.addEventListener('pagehide',stop);window.addEventListener('blur',stop);
  draw();A.register({capture:()=>M.clone(state),restore:s=>{state=normalize(Object.keys(A.record?.model||{}).length?s:{});$('notes').value='';draw();},afterRestore:()=>draw(),check:button=>button.id==='verify'?validate():null});
})();
