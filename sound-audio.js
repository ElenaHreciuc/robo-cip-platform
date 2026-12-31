/* Local audio for the original Inventopia activities. No microphone or remote media. */
(function (g) {
  'use strict';
  function create(notify=()=>{}) {
    let ctx=null,bus=null,token=0,nodes=[],timers=[];
    function stop(){token++;for(const t of timers)clearTimeout(t);timers=[];for(const n of nodes){try{n.stop();}catch{}}nodes=[];g.speechSynthesis?.cancel();}
    async function start(volume=.25){
      stop();const current=token;
      try{const Constructor=g.AudioContext||g.webkitAudioContext;if(!Constructor)throw Error('Audio indisponibil');if(!ctx){ctx=new Constructor();bus=ctx.createGain();bus.connect(ctx.destination);}bus.gain.value=Math.max(0,Math.min(.7,volume))*.3;if(ctx.state==='suspended')await ctx.resume();if(ctx.state!=='running')throw Error('Audio indisponibil');}
      catch{notify('Redarea audio nu este disponibilă. Poți continua folosind cadrele și descrierile.');}
      return current===token?current:null;
    }
    function after(fn,seconds){const current=token;const timer=setTimeout(()=>{if(current===token)fn();},Math.max(0,seconds)*1000);timers.push(timer);}
    function hz(frequency,at=0,duration=.2,level=.6,wave='sine',endFrequency){
      if(!ctx||ctx.state!=='running')return false;
      const time=ctx.currentTime+Math.max(0,at),d=Math.max(.035,duration),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,time);if(endFrequency)osc.frequency.exponentialRampToValueAtTime(endFrequency,time+d);
      gain.gain.setValueAtTime(.0001,time);gain.gain.linearRampToValueAtTime(Math.max(.001,level),time+.01);gain.gain.setValueAtTime(Math.max(.001,level),Math.max(time+.01,time+d-.025));gain.gain.linearRampToValueAtTime(.0001,time+d);osc.connect(gain);gain.connect(bus);osc.start(time);osc.stop(time+d);nodes.push(osc);osc.onended=()=>{osc.disconnect();gain.disconnect();};return true;
    }
    function tone(midi,at=0,duration=.2,level=.6,wave='sine'){return hz(440*Math.pow(2,(midi-69)/12),at,duration,level,wave);}
    function noise(at,duration,level=.4,frequency=650,type='lowpass'){
      if(!ctx||ctx.state!=='running')return false;
      const t=ctx.currentTime+Math.max(0,at),d=Math.max(.025,duration),buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),channel=buffer.getChannelData(0);for(let i=0;i<channel.length;i++)channel[i]=(Math.random()*2-1)*(1-i/channel.length);
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type=type;filter.frequency.value=frequency;source.connect(filter);filter.connect(gain);gain.connect(bus);gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(level,t+.01);gain.gain.linearRampToValueAtTime(.0001,t+d);source.start(t);source.stop(t+d);nodes.push(source);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};return true;
    }
    function effect(kind,at=0,duration=.65,level=.5){
      if(kind==='none')return;
      if(kind==='steps'){for(let t=0;t<duration;t+=.32)noise(at+t,Math.min(.09,duration-t),level,220);}
      else if(kind==='rain'){for(let t=0;t<duration;t+=.3)hz(1350,at+t,Math.min(.11,duration-t),level*.65,'sine',650);}
      else if(kind==='water')noise(at,duration,level*.7,1100,'bandpass');
      else if(kind==='wind')noise(at,duration,level,600);
      else if(kind==='paper'){for(let t=0;t<duration;t+=.16)noise(at+t,Math.min(.12,duration-t),level,2400,'highpass');}
      else if(kind==='drum'){hz(150,at,Math.min(.18,duration),level,'triangle',65);}
      else if(kind==='bell'){hz(1000,at,duration,level*.7);hz(2000,at,duration*.8,level*.15);}
      else hz(440,at,Math.min(.25,duration),level);
    }
    function speak(text){if(!g.speechSynthesis||!g.SpeechSynthesisUtterance){notify('Vocea nu este disponibilă. Citește replica afișată; un ton simplu nu înlocuiește vocea.');return false;}g.speechSynthesis.cancel();const u=new g.SpeechSynthesisUtterance(String(text));u.lang='ro-RO';u.rate=.85;u.onerror=()=>notify('Vocea nu a putut fi redată. Replica rămâne disponibilă în text.');g.speechSynthesis.speak(u);return true;}
    return {start,stop,after,tone,hz,noise,effect,speak};
  }
  const api={create};if(typeof module==='object'&&module.exports)module.exports=api;else g.InventopiaAudio=api;
})(typeof window==='object'?window:globalThis);
