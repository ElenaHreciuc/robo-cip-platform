const test=require('node:test'),assert=require('node:assert/strict');
const {page,Storage}=require('./helpers/activity-dom.cjs');
const record=p=>p.context.InventopiaActivity.record,tick=()=>new Promise(r=>setImmediate(r));
function audioBoundary(p){
  const trace={oscillators:[],noise:[],jobs:[],contexts:[]};let timer=0;
  const parameter=()=>({value:0,setValueAtTime(v){this.value=v;return this;},linearRampToValueAtTime(){return this;},exponentialRampToValueAtTime(){return this;}});
  const node=()=>({connect(){},disconnect(){}});
  class AudioContext{
    constructor(){this.currentTime=0;this.sampleRate=1000;this.state='running';this.destination={};trace.contexts.push(this);}
    resume(){this.state='running';return Promise.resolve();}
    createGain(){return {...node(),gain:parameter()};}
    createOscillator(){const n={...node(),frequency:parameter(),start(at){this.at=at;},stop(at){if(Number.isFinite(at))this.end=at;else this.stopped=true;}};trace.oscillators.push(n);return n;}
    createBuffer(channels,length){const data=new Float32Array(length);return {getChannelData:()=>data};}
    createBufferSource(){const n={...node(),start(at){this.at=at;},stop(at){if(Number.isFinite(at))this.end=at;else this.stopped=true;}};trace.noise.push(n);return n;}
    createBiquadFilter(){return {...node(),frequency:parameter()};}
  }
  p.context.AudioContext=AudioContext;p.context.setTimeout=(fn,ms)=>{const job={id:++timer,fn,ms,cancelled:false,fired:false};trace.jobs.push(job);return job.id;};p.context.clearTimeout=id=>{const job=trace.jobs.find(j=>j.id===id);if(job)job.cancelled=true;};
  trace.fire=job=>{assert.ok(job&&!job.cancelled);job.fired=true;job.fn();};trace.next=()=>trace.jobs.find(j=>!j.cancelled&&!j.fired);return trace;
}
function product(p){p.input('mediaPrediction','Cred că datele vor schimba sunetul și mesajul.');p.input('mediaCaption0','Datele pe care le-am ales în experiment.');p.input('mediaCaption1','Acțiunea pe care o propun colegilor.');p.change('mediaSound0','signal');}

test('the module exposes all seven earlier creative workshops before story-to-melody, with age-aware links',()=>{
  const p=page('learner.html','?moduleId=programare-vizuala&age=8-9'),nav=p.document.querySelector('#soundOverview nav'),links=[...nav.querySelectorAll('a')];assert.equal(links.length,7);assert.equal(p.document.getElementById('soundAge').value,'8-9');for(const a of links){const url=new URL(a.href,'https://inventopia.test');assert.equal(url.searchParams.get('age'),'8-9');assert.equal(url.searchParams.get('moduleId'),'programare-vizuala');}assert.match(p.document.getElementById('soundOverview').textContent,/Povestea ta – Melodia mea/);
});
test('module progress, cards and modal keep self-assessment and stars separate for each age',()=>{
  const storage=new Storage(),id='povestea-ta-melodia-mea',card=p=>p.document.querySelector('[data-mission-id="'+id+'"]');
  const p=page('learner.html','?moduleId=programare-vizuala&age=8-9',storage);card(p).querySelector('[data-action="toggleDone"]').click();card(p).querySelector('[data-action="open"]').click();p.document.getElementById('modal-stars').children[2].click();assert.match(p.document.getElementById('module-progress-label').textContent,/1\/15/);
  const q=page('learner.html','?moduleId=programare-vizuala&age=9-10',storage);assert.match(q.document.getElementById('module-progress-label').textContent,/0\/15/);assert.match(card(q).querySelector('.mission-chip').textContent,/În lucru · —/);card(q).querySelector('[data-action="open"]').click();assert.match(q.document.getElementById('modal-status').textContent,/În lucru · —/);card(q).querySelector('[data-action="toggleDone"]').click();
  const r=page('learner.html','?moduleId=programare-vizuala&age=8-9',storage);assert.match(r.document.getElementById('module-progress-label').textContent,/1\/15/);assert.match(card(r).querySelector('.mission-chip').textContent,/★★/);
});
test('canonical activity progress overrides stale summaries without inheriting another age self-assessment',()=>{
  const id='povestea-ta-melodia-mea',storage=new Storage({'roboCip:module:programare-vizuala':JSON.stringify({moduleId:'programare-vizuala',missions:{[id]:{age:'8-9',source:'self',done:true,selfDone:true,verified:true,stars:3}}}),['inventopia:activity:'+id+':8-9']:JSON.stringify({version:1,id,age:'8-9',completed:true,verified:false}),['inventopia:activity:'+id+':9-10']:JSON.stringify({version:1,id,age:'9-10',completed:false,verified:false})});
  const p=page('learner.html','?moduleId=programare-vizuala&age=9-10',storage);assert.match(p.document.getElementById('module-progress-label').textContent,/0\/15/);const q=page('learner.html','?moduleId=programare-vizuala&age=8-9',storage);assert.match(q.document.getElementById('module-progress-label').textContent,/1\/15/);
});
test('story summary updates during editing and never invents scene targets for an incomplete decision',()=>{
  const p=page('constructor-povesti.html','?age=9-10'),summary=()=>p.document.getElementById('storyText').textContent;assert.match(summary(),/nu este încă completă/);assert.doesNotMatch(summary(),/→ scena 1/);
  p.input('sceneCaption','Robotul ascultă râul înainte de a traversa.');p.input('sceneDuration',5);assert.match(summary(),/Robotul ascultă râul/);assert.match(summary(),/5 s; tăcere/);assert.equal(p.document.getElementById('scene').getAttribute('aria-label'),'Robotul ascultă râul înainte de a traversa.');
  for(let i=0;i<3;i++)p.click('add');p.input('branchQuestion','Podul este deschis?');assert.match(summary(),/DACĂ Podul este deschis\? → scena 3; ALTFEL → scena 4/);p.input('branchQuestion','Putem traversa?');assert.match(summary(),/DACĂ Putem traversa\?/);assert.doesNotMatch(summary(),/Podul este deschis/);
});
test('guided rhythm uses one pitch for all steps; free creation controls pitch separately',async()=>{
  const p=page('laborator-ritmuri.html'),trace=audioBoundary(p);p.click('check');assert.equal(record(p).verified,false);p.click('load');p.click('check');assert.equal(record(p).verified,true);p.click('playA');await tick();assert.equal(trace.oscillators.length,8);assert.ok(trace.oscillators.every(n=>Math.abs(n.frequency.value-261.625565)<.001));
  p.change('rhythmMode','free');p.change('rhythmPitchA','67');p.input('notes','Ritmul meu are pauze între sunetele alese.');p.click('check');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);const before=trace.oscillators.length;p.click('playA');await tick();assert.ok(trace.oscillators.slice(before).every(n=>Math.abs(n.frequency.value-391.995436)<.001));p.click('stop');assert.ok(trace.oscillators.slice(before).every(n=>n.stopped));
});
test('free rhythm permits an intentional pitch contrast between identical rhythmic patterns',()=>{
  const p=page('laborator-ritmuri.html','?age=8-9');p.click('load');p.click('copy');p.change('rhythmMode','free');p.change('rhythmPitchB','67');p.input('notes','Păstrez ritmul și schimb numai înălțimea pistei B.');p.click('check');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
});
for(const file of ['semafor-sonor.html','alerta-meteo-steam.html','economisim-apa.html'])test('numbers alone never complete the creative product: '+file,()=>{
  const p=page(file,'?age=7-8');p.click('verify');assert.equal(record(p).completed,false);product(p);
  if(file==='semafor-sonor.html')p.input('walk',7);else if(file==='alerta-meteo-steam.html')p.input('rain',5);else{p.input('flow',2);p.input('minutes',5);}
  p.click('finishProduct');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);p.input('mediaCaption1','O altă explicație pentru mesajul meu.');assert.equal(record(p).completed,false);
});
test('traffic sound cues and visual phases share the programmed times, and stop cancels remaining phases',async()=>{
  const p=page('semafor-sonor.html'),trace=audioBoundary(p);p.input('cars',5);p.input('walk',6);p.input('cross',3);p.click('mediaPlay');await tick();const jobs=trace.jobs.filter(j=>!j.cancelled);assert.equal(jobs.length,12);assert.ok(trace.oscillators.some(n=>n.at===5));trace.fire(jobs.find(j=>j.ms===5000));assert.equal(p.document.getElementById('mediaLamp-green').dataset.on,'green');trace.fire(jobs.find(j=>j.ms===8000));assert.match(p.document.getElementById('mediaWalker').style.transform,/70px/);p.click('mediaStop');assert.ok(jobs.every(j=>j.cancelled));
});
test('insufficient crossing time cannot start a crossing animation',async()=>{
  const p=page('semafor-sonor.html'),trace=audioBoundary(p);p.input('walk',5);p.input('cross',8);p.click('mediaPlay');await tick();assert.match(p.document.getElementById('mediaStatus').textContent,/insuficient/);assert.equal(trace.jobs.filter(j=>!j.cancelled).length,0);assert.equal(p.document.getElementById('mediaLamp-green').dataset.on,'');
});
test('weather sonification changes rain-event density and labels the accumulation interval',async()=>{
  const p=page('alerta-meteo-steam.html'),trace=audioBoundary(p);p.input('rain',2);p.click('mediaPlay');await tick();const first=trace.oscillators.length;p.input('rain',20);const before=trace.oscillators.length;p.click('mediaPlay');await tick();assert.ok(trace.oscillators.length-before>first);assert.match(p.document.getElementById('mediaModelText').textContent,/24 h/);p.change('mediaFocus','wind');const beforeNoise=trace.noise.length;p.click('mediaPlay');await tick();assert.ok(trace.noise.length>beforeNoise);
});
test('water animation stops the running-water sound on closure and retains correct baseline units',async()=>{
  const p=page('economisim-apa.html','?age=9-10'),trace=audioBoundary(p);p.input('flow',6);p.input('minutes',3);p.input('days',7);p.click('mediaPlay');await tick();assert.ok(trace.noise.length>0);assert.ok(trace.noise.every(n=>n.at<3&&n.end<3.2));trace.fire(trace.jobs.find(j=>!j.cancelled&&j.ms===3000));assert.match(p.document.getElementById('mediaModelText').textContent,/18 L\/zi/);assert.match(p.document.getElementById('metric').textContent,/126 L/);product(p);p.click('finishProduct');assert.equal(record(p).completed,true);
});
test('frame texts, sound choices, predictions and numeric values restore as a single product',()=>{
  const p=page('alerta-meteo-steam.html','?age=8-9');product(p);p.input('rain',15);p.change('mediaSound1','wind');p.input('notes','Am reprezentat ploaia în 24 de ore.');p.click('finishProduct');assert.equal(record(p).completed,true);const q=page('alerta-meteo-steam.html','?age=8-9',new Storage(p.storage.data));assert.equal(q.document.getElementById('rain').value,'15');assert.equal(q.document.getElementById('mediaSound1').value,'wind');assert.match(q.document.getElementById('mediaCaption1').value,/Acțiunea/);q.document.querySelector('[data-age="7-8"]').click();assert.equal(q.document.getElementById('mediaCaption0').value,'');assert.equal(q.document.getElementById('notes').value,'');q.document.querySelector('[data-age="8-9"]').click();assert.equal(q.document.getElementById('rain').value,'15');
});
test('constructor counts do not grade narrative coherence and playback keeps completed work intact',async()=>{
  const p=page('constructor-povesti.html'),trace=audioBoundary(p);p.click('add');p.click('check');assert.equal(record(p).completed,false);p.change('sceneSound','steps');p.input('reflection','Primul cadru introduce personajul, iar al doilea schimbă acțiunea.');p.click('check');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);p.click('play');await tick();trace.fire(trace.next());assert.equal(record(p).completed,true);p.click('pause');assert.equal(record(p).completed,true);
});
test('constructor implements two actual IF/ELSE continuations and requires testing both',async()=>{
  const p=page('constructor-povesti.html','?age=9-10'),trace=audioBoundary(p);for(let i=0;i<3;i++)p.click('add');p.change('action','help');p.change('mood','happy');p.change('sceneSound','bell');p.input('branchQuestion','Podul este închis?');p.input('reflection','Am construit două soluții pentru aceeași problemă a personajului.');p.click('check');assert.equal(record(p).completed,false);
  p.click('play');await tick();trace.fire(trace.next());trace.fire(trace.next());assert.equal(p.document.getElementById('branchChoice').hidden,false);p.click('chooseYes');await tick();assert.equal(record(p).model.index,2);p.click('play');await tick();trace.fire(trace.next());trace.fire(trace.next());p.click('chooseNo');await tick();assert.equal(record(p).model.index,3);p.click('check');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
});
test('Scratch verifies its local model separately from a learner-confirmed project',()=>{
  const p=page('scratchjr-steam.html','?age=9-10');assert.equal(p.document.getElementById('repeats').value,'1');assert.match(p.document.getElementById('steps').textContent,/Bula este text/);p.input('repeats',4);p.click('check');assert.equal(record(p).completed,false);p.input('notes','Am schimbat decorul și am păstrat patru deplasări.');const check=p.document.getElementById('scratchCreated');check.checked=true;check.dispatchEvent(new p.context.Event('change',{bubbles:true}));p.click('finishScratch');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);p.input('scratchProject','javascript:alert(1)');p.click('finishScratch');assert.equal(record(p).completed,false);
});
test('orchestra tests a different drum sample and synthesizes real repeated steps',async()=>{
  const p=page('orchestra-inteligenta.html','?age=7-8'),trace=audioBoundary(p);p.byText('Ascultă exemplul 1').click();await tick();const train=trace.oscillators.at(-1);p.byText('Ascultă sunetul de test').click();await tick();const sample=trace.oscillators.at(-1);assert.notEqual(train.frequency.value,sample.frequency.value);assert.notEqual(train.end-train.at,sample.end-sample.at);const count=trace.noise.length;p.byText('Ascultă exemplul 3').click();await tick();assert.ok(trace.noise.length-count>=3);assert.match(p.document.getElementById('workspace').textContent,/nu a fost folosit la antrenare/);
});
test('a missing speech engine never presents a pure tone as voice',async()=>{
  const p=page('orchestra-inteligenta.html'),trace=audioBoundary(p);p.byText('Ascultă exemplul 4').click();await tick();assert.equal(trace.oscillators.length,0);assert.match(p.document.getElementById('feedback').textContent,/ton simplu nu înlocuiește vocea/);
});
test('upgrading a legacy numeric record preserves values and notes while requiring the new creative product',()=>{
  const saved={version:1,id:'alerta-meteo-steam',moduleId:'programare-vizuala',age:'8-9',title:'Alerta meteo',model:{temp:20,rain:12,wind:15},form:{notes:'Observația mea anterioară.'},checks:{0:{passed:true}},completed:true,verified:true};const p=page('alerta-meteo-steam.html','?age=8-9',new Storage({'inventopia:activity:alerta-meteo-steam:8-9':JSON.stringify(saved)}));assert.equal(p.document.getElementById('rain').value,'12');assert.equal(p.document.getElementById('notes').value,'Observația mea anterioară.');assert.equal(record(p).completed,false);assert.equal(record(p).verified,false);
});
