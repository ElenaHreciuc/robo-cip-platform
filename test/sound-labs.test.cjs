const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../sound-model'),C=require('../activity-catalog');
const {page,Storage}=require('./helpers/activity-dom.cjs');
const {DOMParser}=require('linkedom');
const story=Array.from({length:250},(_,i)=>'cuvânt'+i).join(' ');
function storyPage(age='7-8'){
  const p=page('povestea-ta-melodia-mea.html','?age='+age);p.input('storyTitle','Insula sunetelor');p.input('storyText',story);p.click('generate');return p;
}
const record=p=>p.context.InventopiaActivity.record;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const svgClick=(p,id)=>p.document.getElementById(id).dispatchEvent(new p.context.Event('click',{bubbles:true}));

test('all eight new studios belong to sounds and appear in the served catalogue',()=>{
  const sounds=C.modules['programare-vizuala'].items;assert.equal(sounds.length,15);
  for(const id of ['studiou-efecte-sonore','povestea-care-se-aude','desene-care-canta','depaneaza-orchestra','detectivul-ecoului','harta-sonora','robotul-cu-reactii-sonore','povestea-ta-melodia-mea'])assert.equal(C.resolve(id).moduleId,'programare-vizuala');
  assert.equal(C.missions().find(m=>m.id==='povestea-ta-melodia-mea').durationMinutes,60);
});
test('Romanian word counter handles diacritics, hyphenated words and punctuation consistently',()=>{
  assert.equal(M.countWords('S-a întors. Și-a spus: „Voi încerca!”'),6);assert.equal(M.countWords(' ... ! '),0);assert.equal(M.countWords(story),250);
});
test('symbolic composition stays in eight ordered bars and preserves a perfect fifth',()=>{
  for(let i=0;i<60;i++)for(const mode of ['discover','explore']){
    const options={mode,variant:i,moods:['calm','energy','wonder']},notes=M.melody('Poveste originală '+i,options);
    assert.ok(M.scoreValid(notes));assert.ok(M.hasFifth(notes));assert.equal(M.timed(notes,80).at(-1).at+M.timed(notes,80).at(-1).duration,24);
    assert.ok(notes.every(n=>n.section===(n.bar<2?0:n.bar<6?1:2)));
    if(mode==='discover')assert.ok(notes.every(n=>n.midi===null||[60,67].includes(n.midi)));
    assert.deepEqual(notes,M.melody('Poveste originală '+i,options));
  }
  const notes=M.melody('Altă poveste');assert.equal(M.scoreValid(notes.slice().reverse()),false);
  assert.equal(M.scoreValid([null]),false);assert.equal(M.scoreValid(['notă']),false);
  notes[0].beats=4;assert.equal(M.scoreValid(notes),false);
});
test('MusicXML exports exactly the score events, durations and a safely escaped title',()=>{
  const notes=M.melody(story,{mode:'explore'}),xml=M.musicXML(notes,'<Insula & sunetele>',92),doc=new DOMParser().parseFromString(xml,'text/xml');
  assert.equal(doc.querySelectorAll('measure').length,8);assert.equal(doc.querySelector('work-title').textContent,'<Insula & sunetele>');assert.equal(doc.querySelectorAll('note').length,notes.length);
  [...doc.querySelectorAll('note')].forEach((n,i)=>{assert.equal(Number(n.querySelector('duration').textContent),notes[i].beats);assert.equal(!!n.querySelector('rest'),notes[i].midi===null);});
  assert.equal(doc.querySelector('beats').textContent,'4');assert.equal(doc.querySelector('beat-type').textContent,'4');assert.equal(doc.querySelector('per-minute').textContent,'92');
});
test('WAV has valid PCM samples and the same total duration as the symbolic score',()=>{
  const notes=M.melody(story),buffer=M.wav(notes,80,'triangle'),view=new DataView(buffer);
  assert.equal(Buffer.from(buffer,0,4).toString(),'RIFF');assert.equal(Buffer.from(buffer,8,4).toString(),'WAVE');assert.equal(view.getUint32(24,true),22050);assert.equal(view.getUint32(40,true),buffer.byteLength-44);
  assert.ok(Math.abs((buffer.byteLength-44)/2/22050-24.2)<.001);assert.ok(new Int16Array(buffer,44).some(n=>n!==0));
});
test('story completion requires 250 words and an up-to-date score; creativity stays self reviewed',()=>{
  const p=storyPage();assert.match(p.document.getElementById('wordCount').textContent,/250 \/ 250/);p.click('verify');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
  p.input('storyText',story+' încă');assert.equal(record(p).completed,false);assert.match(p.document.getElementById('scoreStatus').textContent,/schimbat/);p.click('verify');assert.equal(record(p).completed,false);
  p.input('storyText',story.split(' ').slice(0,249).join(' '));p.click('generate');p.click('verify');assert.equal(record(p).completed,false);
});
test('older pupils compare two real variants of the same story and can reopen both',()=>{
  const p=storyPage('8-9');p.click('verify');assert.equal(record(p).completed,false);p.click('keepA');p.input('tempo',100);assert.match(p.document.getElementById('compareInfo').textContent,/B: 100 BPM/);p.click('verify');assert.equal(record(p).completed,true);
  const q=page('povestea-ta-melodia-mea.html','?age=8-9',new Storage(p.storage.data));assert.equal(q.document.getElementById('storyText').value,story);assert.equal(record(q).model.tempo,100);assert.equal(record(q).model.versionA.tempo,84);assert.equal(JSON.stringify(record(q).model.notes),JSON.stringify(record(p).model.notes));assert.equal(q.document.querySelectorAll('#scoreSvg [data-index]').length,record(q).model.notes.length);
});
test('score inspection edits the same event that is exported and audio downloads are real WAV files',async()=>{
  const p=storyPage();svgClick(p,'score-0');p.change('selectedNote','62');assert.equal(record(p).model.notes[0].midi,62);p.click('exportXML');const xml=await p.blobs.at(-1).text();assert.match(xml,/<step>D<\/step>/);
  p.click('exportWav');assert.equal(Buffer.from(await p.blobs.at(-1).arrayBuffer()).subarray(0,4).toString(),'RIFF');
});
test('story titles and text cannot insert executable markup into score, print text or portfolio',()=>{
  const p=storyPage();p.input('storyTitle','<script>alert(1)</script>');p.click('generate');assert.equal(p.document.querySelectorAll('#workspace script').length,0);assert.match(p.document.querySelector('#scoreSvg text').textContent,/<script>/);
});
test('effects require actual sources and pauses between effects rather than a delayed start',()=>{
  const p=page('studiou-efecte-sonore.html','?age=8-9');for(let i=0;i<4;i++)p.click('addEffect');p.change('sound-1','water');for(let i=0;i<4;i++)p.input('at-'+i,3);p.click('verify');assert.equal(record(p).completed,false);p.input('at-3',6);p.click('verify');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
});
test('sound stories preserve edited timings, scene order and an alternate ending',()=>{
  const p=page('povestea-care-se-aude.html','?age=9-10');p.click('addScene');p.click('addScene');for(let i=0;i<4;i++)p.input('sceneText-'+i,'Scena '+i+' schimbă aventura.');p.input('sceneDuration-0',5);assert.match(p.document.getElementById('scene-time-1').textContent,/5–9 s/);p.input('sceneCue-0',2);p.input('alternative','Robotul găsește o altă cale spre casă.');p.click('verify');assert.equal(record(p).completed,true);
  const q=page('povestea-care-se-aude.html','?age=9-10',new Storage(p.storage.data));assert.equal(record(q).model.scenes.length,4);assert.equal(q.document.getElementById('sceneCue-0').value,'2');assert.match(q.document.getElementById('alternative').value,/altă cale/);
});
test('graphic score edits, repeats and compares a four-step motif without confusing loudness and pitch',()=>{
  const p=page('desene-care-canta.html','?age=9-10');svgClick(p,'draw-0-60');svgClick(p,'draw-1-62');svgClick(p,'draw-2-64');p.click('keepA');p.click('repeatMotif');p.click('verify');assert.equal(record(p).completed,true);assert.equal(record(p).model.grid.filter(n=>n!==null).length,12);assert.equal(record(p).model.grid[3],null);
});
for(const [age,indices]of [['7-8',[3]],['8-9',[3,0]],['9-10',[3,0,6]]])test('rhythm repair checks the age-specific pattern: '+age,()=>{
  const p=page('depaneaza-orchestra.html','?age='+age);p.input('prediction','Cred că pașii diferiți trebuie reparați.');p.click('verify');assert.equal(record(p).verified,false);for(const i of indices)p.click('pattern-'+i);if(age==='9-10')p.input('notes','Se repetă grupul de patru pași.');p.click('verify');assert.equal(record(p).verified,true);
});
test('echo compares the same sound at different delays and computes round-trip distance',()=>{
  const p=page('detectivul-ecoului.html','?age=9-10');p.change('echoAnswer','higher');p.click('verify');assert.equal(record(p).verified,false);p.change('echoAnswer','repeat');p.click('keepA');p.input('delay',.8);assert.match(p.document.getElementById('echoCompare').textContent,/Acum: 0.8 s/);p.input('notes','Drumul dus și întors se împarte la doi.');p.click('verify');assert.equal(record(p).verified,true);assert.match(p.document.getElementById('echoInfo').textContent,/137\.2 m/);
});
test('school sound map stores editable locations and a quiet place rather than an empty map',()=>{
  const p=page('harta-sonora.html');p.click('verify');assert.equal(record(p).completed,false);p.change('zoneSound','steps');p.click('zone-coridor');p.change('zoneSound','door');p.click('zone-biblioteca');const quiet=p.document.getElementById('quiet');quiet.checked=true;quiet.dispatchEvent(new p.context.Event('change',{bubbles:true}));p.click('verify');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
});
test('robot event rules are tested and rule edits invalidate previous trials',async()=>{
  const p=page('robotul-cu-reactii-sonore.html','?age=8-9');for(const [i,sound]of ['paper','water','bell'].entries()){p.change('ruleSound-'+i,sound);p.input('ruleCaption-'+i,['Ajută-mă!','Am găsit!','Obstacol!'][i]);}for(const event of ['help','found','obstacle']){p.click('test-'+event);await tick();}p.click('verify');assert.equal(record(p).completed,true);p.change('ruleSound-0','door');assert.equal(record(p).completed,false);assert.equal(record(p).model.tested.length,0);assert.match(p.document.getElementById('testedEvents').textContent,/0\/3/);
});
test('audio unavailable gives actionable feedback and leaves the editors usable',async()=>{
  const p=storyPage();p.click('play');await tick();assert.match(p.document.getElementById('feedback').textContent,/browser.*audio/);p.input('tempo',95);assert.equal(record(p).model.tempo,95);assert.deepEqual(p.errors,[]);
});
test('the youngest traffic-light model never verifies an insufficient crossing time',()=>{
  const p=page('semafor-sonor.html','?age=7-8');p.input('walk',6);p.input('cross',7);p.click('verify');assert.equal(record(p).verified,false);p.input('walk',7);p.input('mediaPrediction','Durata trebuie să fie suficientă.');p.input('mediaCaption0','Așteaptă semnalul potrivit.');p.input('mediaCaption1','Asigură-te înainte de traversare.');p.change('mediaSound0','signal');p.click('finishProduct');assert.equal(record(p).completed,true);assert.equal(record(p).verified,false);
});
test('new sound work survives complete backup/restore and remains separate across ages',()=>{
  const p=storyPage(),S=require('../activity-store'),backup=S.backup(p.storage),storage=new Storage();S.restore(storage,backup);const q=page('povestea-ta-melodia-mea.html','?age=7-8',storage);assert.equal(record(q).model.story,story);q.document.querySelector('[data-age="8-9"]').click();assert.equal(q.document.getElementById('storyText').value,'');q.document.querySelector('[data-age="7-8"]').click();assert.equal(q.document.getElementById('storyText').value,story);
});
test('switching ages starts the appropriate new rhythm challenge and keeps reflections separate',()=>{
  const p=page('depaneaza-orchestra.html','?age=7-8');p.input('notes','Reflecție numai pentru prima vârstă.');p.document.querySelector('[data-age="8-9"]').click();assert.equal(p.document.getElementById('notes').value,'');p.input('prediction','Pașii zero și trei sunt schimbați.');p.click('pattern-3');p.click('pattern-0');p.click('verify');assert.equal(record(p).verified,true);p.document.querySelector('[data-age="7-8"]').click();assert.equal(p.document.getElementById('notes').value,'Reflecție numai pentru prima vârstă.');
});
