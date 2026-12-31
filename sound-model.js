/* Shared symbolic music and timing model. Playback, notation and exports use these events. */
(function (g) {
  'use strict';
  const clamp = (v, min, max, fallback = min) => Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : fallback;
  const countWords = text => (String(text || '').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;
  const clone = v => JSON.parse(JSON.stringify(v));
  const names = {60:'Do',62:'Re',64:'Mi',65:'Fa',67:'Sol'};
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  function randomFor(text) {
    let seed = 2166136261;
    for (const c of String(text)) seed = Math.imul(seed ^ c.codePointAt(0), 16777619) >>> 0;
    return () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  }
  function melody(story, options = {}) {
    const moods = Array.isArray(options.moods) ? options.moods : ['calm','energy','calm'];
    const rand = randomFor(String(story) + '|' + (options.variant || 0) + '|' + moods.join('|') + '|' + options.mode);
    const palette = options.mode === 'explore' ? [60,62,64,65,67] : [60,67];
    const notes = [];
    for (let bar = 0; bar < 8; bar++) {
      const section = bar < 2 ? 0 : bar < 6 ? 1 : 2;
      const mood = moods[section];
      let lengths = mood === 'energy' ? [1,1,1,1] : mood === 'wonder' ? [1,2,1] : rand() < .5 ? [2,2] : [1,1,2];
      if (bar === 0) lengths = [2,2];
      if (bar === 7) lengths = [4];
      lengths.forEach((beats, i) => {
        const rest = bar > 0 && bar < 7 && i > 0 && rand() < .16;
        const midi = bar === 0 ? (i === 0 ? 60 : 67) : bar === 7 ? 60 : palette[Math.floor(rand() * palette.length)];
        notes.push({bar, section, beats, midi:rest ? null : midi});
      });
    }
    return notes;
  }
  function scoreValid(notes) {
    if (!Array.isArray(notes) || !notes.length || notes.length > 32) return false;
    if (!notes.every(n => n && typeof n === 'object')) return false;
    return Array.from({length:8}, (_, bar) => notes.filter(n => n.bar === bar)).every(ns => ns.length && ns.every(n => [1,2,4].includes(n.beats) && (n.midi === null || Object.hasOwn(names,n.midi))) && ns.reduce((a,n) => a+n.beats,0) === 4) && notes.every((n,i) => Number.isInteger(n.bar) && n.bar >= 0 && n.bar < 8 && (!i || n.bar >= notes[i-1].bar));
  }
  function timed(notes, tempo = 84) {
    let cursor = 0;
    return notes.map((n, index) => {
      const duration = n.beats * 60 / clamp(tempo,40,160,84);
      const event = {...n, index, at:cursor, duration}; cursor += duration; return event;
    });
  }
  function hasFifth(notes) {
    return notes.some((n,i) => n.midi !== null && notes[i+1]?.midi !== null && Math.abs(n.midi - notes[i+1]?.midi) === 7);
  }
  function musicXML(notes, title, tempo = 84) {
    if (!scoreValid(notes)) throw Error('Partitura nu este validă.');
    const types = {1:'quarter',2:'half',4:'whole'};
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0"><work><work-title>'+escape(title || 'Melodia mea')+'</work-title></work><part-list><score-part id="P1"><part-name>Melodia mea</part-name></score-part></part-list><part id="P1">';
    for(let bar=0;bar<8;bar++) {
      xml += '<measure number="'+(bar+1)+'">';
      if(bar===0) xml += '<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>'+clamp(tempo,40,160,84)+'</per-minute></metronome></direction-type><sound tempo="'+clamp(tempo,40,160,84)+'"/></direction>';
      for(const n of notes.filter(n=>n.bar===bar)) {
        const pitch=n.midi===null?'<rest/>':'<pitch><step>'+({60:'C',62:'D',64:'E',65:'F',67:'G'}[n.midi])+'</step><octave>4</octave></pitch>';
        xml += '<note>'+pitch+'<duration>'+n.beats+'</duration><type>'+types[n.beats]+'</type></note>';
      }
      if(bar===7)xml+='<barline location="right"><bar-style>light-heavy</bar-style></barline>';
      xml+='</measure>';
    }
    return xml+'</part></score-partwise>';
  }
  function wav(notes, tempo, instrument='sine') {
    const events=timed(notes,tempo),rate=22050,last=events[events.length-1],seconds=(last?last.at+last.duration:0)+.2;
    const samples=Math.ceil(seconds*rate),buffer=new ArrayBuffer(44+samples*2),view=new DataView(buffer);
    const str=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
    str(0,'RIFF');view.setUint32(4,36+samples*2,true);str(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,samples*2,true);
    for(const n of events) {
      if(n.midi===null)continue;
      const f=440*Math.pow(2,(n.midi-69)/12),duration=n.duration;
      const start=Math.floor(n.at*rate),count=Math.floor(duration*rate);
      for(let j=0;j<count;j++) {
        const t=j/rate,phase=2*Math.PI*f*t;
        const wave=instrument==='triangle' ? 2/Math.PI*Math.asin(Math.sin(phase)) : Math.sin(phase);
        const env=Math.min(1,t/.015,(duration-t)/.035);
        view.setInt16(44+(start+j)*2,Math.round(wave*env*.18*32767),true);
      }
    }
    return buffer;
  }
  const api={clamp,countWords,clone,names,melody,scoreValid,timed,hasFifth,musicXML,wav,escape};
  if(typeof module==='object'&&module.exports)module.exports=api;else g.InventopiaSoundModel=api;
})(typeof window==='object'?window:globalThis);
