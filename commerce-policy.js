/* Public offer; payment amounts and access decisions are rechecked on the server. */
(function(g){'use strict';
const free={
  'algoritmi-lingvistici':'transformari-cuvinte',
  'cartografie-digitala':'harta-grid',
  'proiectare-3d':'constructor-3d',
  'programare-vizuala':'laborator-ritmuri'
};
const moduleMinor=4900,fullMinor=12900,months=12,seats=2;
function quote(target,licenses=[],now=new Date()){
  if(target!=='complet'&&!Object.hasOwn(free,target))throw Error('Pachet necunoscut.');
  const active=licenses.filter(l=>l.status==='active'&&new Date(l.starts_at)<=now&&new Date(l.expires_at)>now);
  if(active.some(l=>l.scope==='complet'||l.scope===target))throw Error('Ai deja acces la acest pachet.');
  const earliest=active.slice().sort((a,b)=>new Date(a.expires_at)-new Date(b.expires_at))[0];
  const period=earliest?.period_id||null,cycle=active.filter(l=>l.period_id===period);
  const paid=cycle.reduce((sum,l)=>sum+Number(l.amount_minor||0),0);
  if(target!=='complet'&&paid+moduleMinor>=fullMinor)throw Error('Alege pachetul complet pentru a plăti numai diferența rămasă.');
  const credit=target==='complet'?Math.min(paid,fullMinor):0;
  return {target,amountMinor:(target==='complet'?fullMinor:moduleMinor)-credit,creditMinor:credit,periodId:period,expiresAt:earliest?.expires_at||null};
}
function yearAfter(when){const d=new Date(when),month=d.getUTCMonth();d.setUTCFullYear(d.getUTCFullYear()+1);if(d.getUTCMonth()!==month)d.setUTCDate(0);return d;}
const api={free,moduleMinor,fullMinor,months,seats,quote,yearAfter};
if(typeof module==='object'&&module.exports)module.exports=api;else g.InventopiaOffer=api;
})(typeof globalThis!=='undefined'?globalThis:this);
