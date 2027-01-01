'use strict';
const express=require('express');
const parseJSON=require('json-bigint')({storeAsString:true,strict:true,protoAction:'error',constructorAction:'error'}).parse;
const C=require('./activity-catalog'),P=require('./commerce-policy'),S=require('./commerce-service');
const html=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(n/100).toLocaleString('ro-RO',{maximumFractionDigits:2})+' lei';
const date=x=>new Intl.DateTimeFormat('ro-RO',{dateStyle:'long',timeZone:'Europe/Bucharest'}).format(new Date(x));
const scopeTitle=id=>id==='complet'?'Inventopia complet':C.modules[id]?.title||'Pachet Inventopia';
const ageOf=req=>C.ages.includes(req.query.age)?req.query.age:'7-8';
function shell(title,body){return '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html(title)+' | Inventopia</title><link rel="stylesheet" href="/commerce.css"></head><body><main><header><a href="/inventopia"><img class="logo" src="/inventopia-logo.png" alt="Inventopia"></a><nav aria-label="Navigare acces"><a href="/gratuit">Activități gratuite</a><a href="/acces">Pachete pentru adulți</a><a href="/modules.html">Toate modulele</a><a href="/portofolio.html">Portofoliul meu</a></nav><h1>'+html(title)+'</h1></header>'+body+'</main></body></html>';}
function freeCards(age){return Object.entries(P.free).map(([id,mission])=>{const x=C.resolve(mission);return '<article class="card"><span class="badge">Gratuit</span><h2>'+html(C.modules[id].title)+'</h2><h3>'+html(x.title)+'</h3><p>'+html(x.tagline)+'</p><a class="button" href="'+html(C.link(x,age))+'">Începe activitatea</a></article>';}).join('');}
function createCommerce({database,accounts,env=process.env}){
  const router=express.Router(),getConfig=()=>S.configuration(env,database.pool);
  const account=req=>accounts.account(req);
  function privatePage(res){res.set('Cache-Control','no-store');res.set('Referrer-Policy','same-origin');}
  async function adultAccount(req,res){const a=await account(req);if(!a){res.redirect(303,'/cont/conectare');return null;}if(!S.adult(a)){res.status(403).send(shell('Accesul se gestionează de către adult','<p>Părintele sau profesorul poate gestiona pachetele în propriul cont.</p><a class="button" href="/gratuit">Continuă cu o activitate gratuită</a>'));return null;}return a;}
  function sameOrigin(req,res,next){let expected;try{expected=new URL(req.protocol+'://'+req.get('host')).origin;}catch{return res.sendStatus(403);}if(req.get('origin')!==expected)return res.sendStatus(403);next();}
  function wrap(fn){return async(req,res,next)=>{try{await fn(req,res,next);}catch(e){console.error('[commerce] Request failed:',e.code||e.name||'Error');if(!res.headersSent)res.status(503).send(shell('Reîncearcă mai târziu','<p>Serviciul de acces nu este disponibil momentan. Lucrările salvate pe dispozitiv pot fi exportate din portofoliu.</p><a class="button" href="/portofolio.html">Portofoliul meu</a>'));}};}
  function action(target,a,licenses,config){
    let q;try{q=P.quote(target,licenses);}catch(e){return '<p class="notice good">'+html(e.message)+'</p>';}
    if(config.mode!=='live'||!config.ready)return '<button type="button" disabled>Plățile se deschid în curând</button>';
    if(!a)return '<a class="button" href="/cont/conectare">Conectare pentru cumpărare</a>';
    if(!S.adult(a))return '<p>Părintele sau profesorul gestionează accesul.</p>';
    return '<form method="post" action="/cont/cumpara"><input type="hidden" name="target" value="'+html(target)+'"><p class="amount">De achitat: '+money(q.amountMinor)+'</p>'+(q.creditMinor?'<p>Se deduc '+money(q.creditMinor)+' achitați în perioada curentă. Acces până la '+date(q.expiresAt)+'.</p>':'')+'<button type="submit">Continuă la plata de '+money(q.amountMinor)+'</button></form>';
  }
  router.get('/gratuit',(req,res)=>{const age=ageOf(req);res.send(shell('Patru activități gratuite','<p class="lead">Câte o activitate completă din fiecare modul. Explorezi, creezi și salvezi rezultatul pe dispozitiv.</p><form method="get"><label for="freeAge">Vârsta exploratorului</label><div class="row"><select id="freeAge" name="age">'+C.ages.map(a=>'<option value="'+a+'"'+(age===a?' selected':'')+'>'+a.replace('-','–')+' ani</option>').join('')+'</select><button type="submit">Arată activitățile</button></div></form><section class="grid" aria-label="Activități gratuite">'+freeCards(age)+'</section><p><a href="/acces">Vezi pachetele pentru părinți și profesori</a></p>'));});
  router.get('/acces',wrap(async(req,res)=>{
    privatePage(res);const config=getConfig(),a=await account(req),licenses=a?await S.owned(database.pool,a.id):[],age=ageOf(req);
    const preview=config.mode==='preview';
    let body='<p class="lead">Începe cu o activitate gratuită în fiecare modul. Alege apoi un modul complet sau întreaga platformă pentru familia ta.</p>';
    if(preview)body+='<p class="notice" role="status">Previzualizarea ofertei. În perioada de testare poți explora toate activitățile. Plățile se vor deschide după verificarea activării accesului.</p>';
    else if(!config.ready)body+='<p class="notice" role="status">Plățile sunt temporar indisponibile. Cele patru activități gratuite rămân accesibile.</p>';
    if(req.query.activity){const item=C.resolve(req.query.activity);if(item)body+='<p class="notice">'+html(item.title)+' face parte din modulul '+html(C.modules[item.moduleId].title)+'.</p>';}
    body+='<section class="grid" aria-label="Pachete Inventopia"><article class="card"><span class="badge">Descoperă</span><h2>Începe gratuit</h2><p class="price">0 lei</p><p>Patru activități complete, pentru toate cele trei grupe de vârstă.</p><a class="button secondary" href="/gratuit?age='+age+'">Alege o activitate gratuită</a></article><article class="card"><h2>Un modul complet</h2><p class="price">49 lei</p><p>Acces timp de 12 luni la toate activitățile modulului ales și la toate cele trei grupe de vârstă.</p><a class="button secondary" href="#alege-modulul">Alege modulul</a></article><article class="card"><span class="badge">Toate cele patru module</span><h2>Inventopia complet</h2><p class="price">129 lei</p><p>Cele 36 de activități, pentru 12 luni. Include toate cele 15 activități din Sunete și Animații.</p>'+action('complet',a,licenses,config)+'</article></section><p>Pachetele plătite includ contul adultului și maximum două profiluri de copii din familia sa. Plata este unică; reînnoirea se face la alegerea adultului.</p><section id="alege-modulul"><h2>Alege modulul complet</h2><div class="grid">';
    for(const [id,m]of Object.entries(C.modules))body+='<article class="card"><h3>'+html(m.title)+'</h3><p>'+m.items.length+' activități · 7–8, 8–9 și 9–10 ani</p><p class="price">49 lei</p><p>Activitatea gratuită: '+html(C.resolve(P.free[id]).title)+'.</p>'+action(id,a,licenses,config)+'</article>';
    body+='</div></section><section class="card"><h2>Plătești diferența când alegi mai mult</h2><p>După un modul de 49 lei, trecerea la Inventopia complet costă încă <strong>80 lei</strong>. După două module, diferența este de <strong>31 lei</strong>.</p><p>Se deduc plățile eligibile din aceeași perioadă de acces. Pachetele adăugate păstrează data de expirare a primului pachet; data apare înainte de plată.</p></section><details><summary>Ce se întâmplă cu lucrările copilului?</summary><p>Lucrările salvate și exportul din portofoliul dispozitivului rămân accesibile după expirarea pachetului. Poți continua oricând cu activitățile gratuite. Exportă periodic o copie a lucrului tău.</p></details><details><summary>Pot folosi pachetul cu o clasă?</summary><p>Pachetele afișate sunt pentru familie și pregătirea individuală a profesorului. Licența pentru o clasă va avea o ofertă separată.</p></details><p class="small">'+(preview?'Prețuri propuse pentru lansare. Oferta comercială și condițiile de cumpărare vor fi confirmate înaintea deschiderii plăților.':'Prețul total și condițiile aplicabile se afișează înainte de finalizarea comenzii în magazin.')+'</p>';
    if(config.emailReady)body+='<div class="row"><a class="button secondary" href="/cont/inregistrare">Creează cont de adult</a><a class="button secondary" href="/cont/acces">Pachetele mele</a></div>';
    res.send(shell('Acces și pachete Inventopia',body));
  }));
  router.get('/cont/acces',wrap(async(req,res)=>{
    privatePage(res);const a=await adultAccount(req,res);if(!a)return;const licenses=await S.owned(database.pool,a.id);
    const profiles=(await database.pool.query('SELECT p.id,a.nickname FROM family_links f JOIN learner_profiles p ON p.id=f.learner_id JOIN accounts a ON a.id=p.account_id WHERE f.parent_id=$1',[a.id])).rows;
    const orders=(await database.pool.query("SELECT target,status FROM inventopia_orders WHERE account_id=$1 AND status IN ('review','refund_hold')",[a.id])).rows;
    let body='<p>Gestionează pachetele și alege maximum două profiluri proprii pentru fiecare licență activă.</p>';
    if(!licenses.length)body+='<p>Nu ai încă un pachet activ.</p>';
    for(const l of licenses){const active=l.status==='active'&&new Date(l.expires_at)>new Date();body+='<article class="card"><h2>'+html(scopeTitle(l.scope))+'</h2><p>'+(l.status==='refund_hold'?'În verificare după rambursare':active?'Activ':'Expirat')+' · până la '+date(l.expires_at)+'</p>';
      if(active&&profiles.length){const selected=(await database.pool.query('SELECT learner_id FROM inventopia_license_seats WHERE license_id=$1',[l.id])).rows.map(x=>x.learner_id);body+='<form method="post" action="/cont/acces/profiluri"><input type="hidden" name="license" value="'+html(l.id)+'"><fieldset><legend>Profilurile cu acces · maximum două</legend>'+profiles.map(p=>'<label class="check"><input type="checkbox" name="learners" value="'+html(p.id)+'"'+(selected.includes(p.id)?' checked':'')+'>'+html(p.nickname)+'</label>').join('')+'</fieldset><div class="row"><button type="submit">Salvează profilurile</button></div></form>';}
      body+='</article>';
    }
    if(orders.length)body+='<p class="notice">Există o comandă în verificare. Contactează administratorul magazinului folosind datele din confirmarea comenzii înainte de a plăti din nou.</p>';
    body+='<div class="row"><a class="button" href="/acces">Vezi pachetele</a><a class="button secondary" href="/cont/panou">Profilurile familiei</a></div>';res.send(shell('Pachetele mele',body));
  }));
  router.post('/cont/cumpara',sameOrigin,wrap(async(req,res)=>{privatePage(res);const config=getConfig();if(config.mode!=='live'||!config.ready)return res.status(503).send(shell('Plățile se deschid în curând','<p>Oferta poate fi consultată, iar activitățile sunt disponibile conform perioadei de testare.</p><a class="button" href="/acces">Înapoi la pachete</a>'));const a=await adultAccount(req,res);if(!a)return;try{const order=await S.startOrder(database.pool,a,req.body.target,config);res.redirect(303,order.url);}catch(e){res.status(409).send(shell('Verifică pachetul','<p>'+html(e.message)+'</p><a class="button" href="/acces">Înapoi la pachete</a>'));}}));
  router.post('/cont/acces/profiluri',sameOrigin,wrap(async(req,res)=>{privatePage(res);const a=await adultAccount(req,res);if(!a)return;const ids=req.body.learners===undefined?[]:Array.isArray(req.body.learners)?req.body.learners:[req.body.learners];try{await S.assignSeats(database.pool,a,req.body.license,ids);res.redirect(303,'/cont/acces');}catch(e){res.status(400).send(shell('Verifică profilurile','<p>'+html(e.message)+'</p><a class="button" href="/cont/acces">Înapoi la pachetele mele</a>'));}}));
  const privateFiles=new Set(['app.js','db.js','accounts.js','learnerController.js','learnerRoutes.js','commerce-service.js','commerce-routes.js']);
  const guard=wrap(async(req,res,next)=>{
    let pathname;try{pathname=decodeURIComponent(req.path);}catch{return res.sendStatus(400);}
    const parts=pathname.split('/').filter(Boolean),file=parts.at(-1);
    if(privateFiles.has(file))return res.sendStatus(404);
    if(!(parts.length===1||parts.length===2&&parts[0]==='resources')||!file?.endsWith('.html'))return next();
    const item=C.resolve(file.slice(0,-5),req.query.moduleId);if(!item)return next();
    if(item.pageHref!=='/resources/'+file)return res.redirect(302,C.link(item,ageOf(req)));
    const config=getConfig();if(config.mode==='preview'||P.free[item.moduleId]===item.missionId)return next();
    privatePage(res);
    if(!config.ready)return res.status(503).send(shell('Activitate temporar indisponibilă','<p>Această activitate se va deschide odată cu activarea pachetelor.</p><a class="button" href="/gratuit">Alege o activitate gratuită</a>'));
    const a=await account(req);if(await S.allowed(database.pool,a,item.moduleId))return next();
    res.redirect(303,'/acces?activity='+encodeURIComponent(item.missionId)+'&age='+ageOf(req));
  });
  const webhook=wrap(async(req,res)=>{
    const config=getConfig();if(config.mode!=='live'||!config.ready)return res.sendStatus(503);
    if(req.get('x-shopify-shop-domain')!==config.shop||!S.verifiedDelivery(req.body,req.get('x-shopify-hmac-sha256'),config.secret))return res.sendStatus(401);
    let body;try{body=parseJSON(req.body.toString('utf8'));if(!body||typeof body!=='object'||Array.isArray(body))throw Error();}catch{return res.sendStatus(400);}
    const topic=req.get('x-shopify-topic');let result;
    if(topic==='orders/paid')result=await S.paid(database.pool,body,config);
    else if(topic==='refunds/create')result=await S.refund(database.pool,body);
    else return res.sendStatus(400);
    res.json(result);
  });
  return {router,guard,webhook};
}
module.exports=createCommerce;
