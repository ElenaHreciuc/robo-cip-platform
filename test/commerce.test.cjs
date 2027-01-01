const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {newDb,DataType}=require('pg-mem');
const P=require('../commerce-policy'),S=require('../commerce-service'),database=require('../db'),C=require('../activity-catalog');
const keys=[...Object.keys(P.free),'complet','complet-8000','complet-3100'];
const env={INVENTOPIA_COMMERCE_MODE:'live',INVENTOPIA_SALES_VERIFIED:'true',SHOPIFY_INVENTOPIA_DOMAIN:'example-license-test.myshopify.com',SHOPIFY_INVENTOPIA_WEBHOOK_SECRET:'fixture-signing-value-only-for-tests',SHOPIFY_INVENTOPIA_VARIANTS:JSON.stringify(Object.fromEntries(keys.map((k,i)=>[k,String(100001+i)]))),SMTP_HOST:'mail.example.invalid',SMTP_USER:'fixture',SMTP_PASSWORD:'fixture',MAIL_FROM:'fixture@example.invalid'};
async function setup(){
 const mem=newDb();mem.public.registerFunction({name:'gen_random_uuid',returns:DataType.uuid,impure:true,implementation:crypto.randomUUID});
 mem.public.registerOperator({operator:'~',left:DataType.text,right:DataType.text,returns:DataType.bool,implementation:(value,pattern)=>new RegExp(pattern).test(value)});
 const {Pool}=mem.adapters.createPg(),pool=new Pool();await pool.query(database.schema);
 const parent={id:crypto.randomUUID(),role:'parent',status:'active',email:'parent@example.invalid'},other={id:crypto.randomUUID(),role:'parent',status:'active',email:'other@example.invalid'};
 const salt='fixture-salt',password='Only-for-a-local-fixture-123',hash=salt+':'+crypto.scryptSync(password,salt,64).toString('hex');
 for(const a of [parent,other])await pool.query("INSERT INTO accounts(id,email,role,status,password_hash) VALUES($1,$2,$3,$4,$5)",[a.id,a.email,a.role,a.status,hash]);
 const kids=[];for(let i=0;i<4;i++){const a={id:crypto.randomUUID(),role:'student',status:'active'};await pool.query("INSERT INTO accounts(id,nickname,role,status) VALUES($1,$2,'student','active')",[a.id,'test_student_'+i]);const p=(await pool.query('INSERT INTO learner_profiles(account_id,age_band) VALUES($1,$2) RETURNING id',[a.id,'8-9'])).rows[0];await pool.query('INSERT INTO family_links(parent_id,learner_id) VALUES($1,$2)',[i<3?parent.id:other.id,p.id]);kids.push({...a,learnerId:p.id});}
 return {pool,parent,other,kids,password,config:S.configuration(env,pool)};
}
let provider=9007199254740993000n;
function payload(order,config,overrides={}){return {id:String(++provider),financial_status:'paid',test:false,currency:'RON',total_price:(order.quote.amountMinor/100).toFixed(2),line_items:[{variant_id:config.variants[order.quote.target==='complet'&&order.quote.creditMinor?'complet-'+order.quote.amountMinor:order.quote.target],quantity:1}],note_attributes:[{name:'inventopia_order',value:order.id}],...overrides};}
async function purchase(f,target,now=new Date()){const order=await S.startOrder(f.pool,f.parent,target,f.config,now),body=payload(order,f.config),result=await S.paid(f.pool,body,f.config,now);assert.equal(result.status,'activated');return {order,body,result};}

test('one complete free mission per module is canonical and available at all three ages',()=>{
 assert.equal(Object.keys(P.free).length,4);for(const [moduleId,id]of Object.entries(P.free)){const x=C.resolve(id,moduleId);assert.equal(x.moduleId,moduleId);for(const age of C.ages)assert.ok(C.link(x,age).includes('age='+age));}
});
test('an incomplete payment setup cannot activate sales and a requested live mode remains explicit',()=>{
 assert.equal(S.configuration({},{}).mode,'preview');assert.equal(S.configuration({INVENTOPIA_COMMERCE_MODE:'live'},{}).mode,'live');assert.equal(S.configuration({INVENTOPIA_COMMERCE_MODE:'live'},{}).ready,false);assert.equal(S.configuration(env,{}).ready,true);assert.equal(S.configuration({...env,INVENTOPIA_SALES_VERIFIED:''},{}).ready,false);
 const bad={...env,SHOPIFY_INVENTOPIA_DOMAIN:'example.com@evil.invalid'};assert.equal(S.configuration(bad,{}).ready,false);
 assert.equal(S.configuration({...env,INVENTOPIA_COMMERCE_MODE:'liv'},{}).mode,'paused');assert.equal(S.configuration({...env,INVENTOPIA_COMMERCE_MODE:'liv'},{}).ready,false);
});
test('progressive prices are 49, 80 and 31 lei and keep the original period',()=>{
 const now=new Date(),expiry=P.yearAfter(now),base={status:'active',starts_at:now,expires_at:expiry,period_id:'period',amount_minor:4900};
 assert.equal(P.quote('complet',[],now).amountMinor,12900);const q=P.quote('complet',[{...base,scope:'programare-vizuala'}],now);assert.equal(q.amountMinor,8000);assert.equal(q.expiresAt,expiry);
 const two=[{...base,scope:'programare-vizuala'},{...base,scope:'proiectare-3d'}];assert.equal(P.quote('complet',two,now).amountMinor,3100);assert.throws(()=>P.quote('cartografie-digitala',two,now),/complet/);assert.throws(()=>P.quote('programare-vizuala',two,now),/deja/);
 assert.equal(P.yearAfter(new Date('2028-02-29T12:15:00Z')).toISOString(),'2029-02-28T12:15:00.000Z');
});
test('checkout creation only reserves an order; a paid event grants exactly its module',async()=>{
 const f=await setup(),order=await S.startOrder(f.pool,f.parent,'programare-vizuala',f.config);const url=new URL(order.url);assert.equal(url.hostname,env.SHOPIFY_INVENTOPIA_DOMAIN);assert.equal(url.searchParams.get('attributes[inventopia_order]'),order.id);assert.equal(await S.allowed(f.pool,f.parent,'programare-vizuala'),false);
 const body=payload(order,f.config),result=await S.paid(f.pool,body,f.config);assert.equal(result.status,'activated');assert.equal(await S.allowed(f.pool,f.parent,'programare-vizuala'),true);assert.equal(await S.allowed(f.pool,f.parent,'proiectare-3d'),false);assert.equal(await S.allowed(f.pool,f.other,'programare-vizuala'),false);
});
test('a repeated paid delivery never creates another license or extends expiration',async()=>{
 const f=await setup(),paid=await purchase(f,'programare-vizuala'),before=(await S.owned(f.pool,f.parent.id))[0];assert.equal((await S.paid(f.pool,paid.body,f.config)).status,'duplicate');const after=await S.owned(f.pool,f.parent.id);assert.equal(after.length,1);assert.equal(+new Date(after[0].expires_at),+new Date(before.expires_at));
});
test('module-to-complete upgrade charges only 80 lei and preserves original expiration and child seats',async()=>{
 const f=await setup(),first=await purchase(f,'programare-vizuala');await S.assignSeats(f.pool,f.parent,first.result.licenseId,[f.kids[0].learnerId,f.kids[1].learnerId]);
 const second=await purchase(f,'complet');assert.equal(second.order.quote.amountMinor,8000);assert.equal(+new Date(second.result.expiresAt),+new Date(first.result.expiresAt));assert.equal(await S.allowed(f.pool,f.kids[0],'proiectare-3d'),true);assert.equal(await S.allowed(f.pool,f.kids[2],'proiectare-3d'),false);
});
test('two purchased modules leave 31 lei to complete access, with no third module charge',async()=>{
 const f=await setup();await purchase(f,'programare-vizuala');await purchase(f,'proiectare-3d');await assert.rejects(S.startOrder(f.pool,f.parent,'cartografie-digitala',f.config),/diferența/);const order=await purchase(f,'complet');assert.equal(order.order.quote.amountMinor,3100);assert.equal(await S.allowed(f.pool,f.parent,'algoritmi-lingvistici'),true);
});
test('seat assignment rejects another family, a third profile and another owner license',async()=>{
 const f=await setup(),license=await purchase(f,'complet');await S.assignSeats(f.pool,f.parent,license.result.licenseId,[f.kids[0].learnerId,f.kids[1].learnerId]);
 await assert.rejects(S.assignSeats(f.pool,f.parent,license.result.licenseId,[f.kids[3].learnerId]),/familiei/);await assert.rejects(S.assignSeats(f.pool,f.parent,license.result.licenseId,f.kids.slice(0,3).map(k=>k.learnerId)),/maximum/);await assert.rejects(S.assignSeats(f.pool,f.other,license.result.licenseId,[]),/contul tău/);assert.equal(await S.allowed(f.pool,f.kids[0],'programare-vizuala'),true);
 await S.assignSeats(f.pool,f.parent,license.result.licenseId,[f.kids[2].learnerId]);assert.equal(await S.allowed(f.pool,f.kids[0],'programare-vizuala'),false);assert.equal(await S.allowed(f.pool,f.kids[2],'programare-vizuala'),true);
});
test('an expired purchase grants no access or price credit for a new period',async()=>{
 const f=await setup(),past=new Date();past.setUTCFullYear(past.getUTCFullYear()-2);await purchase(f,'programare-vizuala',past);assert.equal(await S.allowed(f.pool,f.parent,'programare-vizuala'),false);const order=await S.startOrder(f.pool,f.parent,'complet',f.config);assert.equal(order.quote.amountMinor,12900);assert.equal(order.quote.expiresAt,null);
});
test('wrong amounts, currency, variants and stale reservations never grant paid access',async()=>{
 for(const bad of [{total_price:'1.00'},{currency:'EUR'},{line_items:[{variant_id:'12345',quantity:1}]},{line_items:[{variant_id:'100004',quantity:2}]}]){const f=await setup(),order=await S.startOrder(f.pool,f.parent,'complet',f.config);assert.equal((await S.paid(f.pool,payload(order,f.config,bad),f.config)).status,'review');assert.equal((await S.owned(f.pool,f.parent.id)).length,0);}
 const f=await setup(),then=new Date(Date.now()-3*3600e3),order=await S.startOrder(f.pool,f.parent,'complet',f.config,then);assert.equal((await S.paid(f.pool,payload(order,f.config),f.config)).status,'review');
});
test('test orders and an unsigned or modified webhook cannot activate real access',()=>{
 const raw=Buffer.from('{"id":123}'),signature=crypto.createHmac('sha256',env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET).update(raw).digest('base64');assert.equal(S.verifiedDelivery(raw,signature,env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET),true);assert.equal(S.verifiedDelivery(Buffer.from('{"id":124}'),signature,env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET),false);assert.equal(S.verifiedDelivery(raw,signature,''),false);assert.equal(S.verifiedDelivery(raw,'',env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET),false);
});
test('a Shopify test payment and a student checkout never grant a paid license',async()=>{
 const f=await setup();await assert.rejects(S.startOrder(f.pool,f.kids[0],'complet',f.config),/adultului/);const order=await S.startOrder(f.pool,f.parent,'complet',f.config);assert.equal((await S.paid(f.pool,payload(order,f.config,{test:true}),f.config)).status,'ignored');assert.equal((await S.owned(f.pool,f.parent.id)).length,0);
});
test('a pending full-price checkout cannot reuse an obsolete upgrade quote after another purchase',async()=>{
 const f=await setup(),order=await S.startOrder(f.pool,f.parent,'complet',f.config);await purchase(f,'programare-vizuala');assert.equal((await S.paid(f.pool,payload(order,f.config),f.config)).status,'review');assert.equal(await S.allowed(f.pool,f.parent,'proiectare-3d'),false);assert.equal(await S.allowed(f.pool,f.parent,'programare-vizuala'),true);
});
test('refund holds the complete billing period, including an upgrade that used its credit',async()=>{
 const f=await setup(),first=await purchase(f,'programare-vizuala');await purchase(f,'complet');await S.refund(f.pool,{id:'12345',order_id:first.body.id,refund_line_items:[]});assert.equal(await S.allowed(f.pool,f.parent,'proiectare-3d'),false);assert.ok((await S.owned(f.pool,f.parent.id)).every(l=>l.status==='refund_hold'));await assert.rejects(S.startOrder(f.pool,f.parent,'complet',f.config),/verificare/);
});
test('a refund arriving before the paid notification prevents later activation',async()=>{
 const f=await setup(),order=await S.startOrder(f.pool,f.parent,'complet',f.config),body=payload(order,f.config);await S.refund(f.pool,{id:'12345',order_id:body.id,refund_line_items:[]});assert.equal((await S.paid(f.pool,body,f.config)).status,'refund_hold');assert.equal((await S.owned(f.pool,f.parent.id)).length,0);
});
test('HTTP preview, server access guards, persistent login, raw webhooks and direct aliases work together',async()=>{
 const f=await setup(),originalEnv={...process.env};Object.assign(process.env,env);process.env.INVENTOPIA_COMMERCE_MODE='preview';database.pool=f.pool;
 const app=require('../app'),server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 const req=(path,options={})=>fetch(base+path,{redirect:'manual',...options});
 try{
  const pricing=await req('/acces');assert.equal(pricing.status,200);const offer=await pricing.text();assert.match(offer,/49 lei/);assert.match(offer,/129 lei/);assert.match(offer,/Plățile se deschid în curând/);assert.doesNotMatch(offer,/action="\/cont\/cumpara"/);
  const free=await req('/gratuit?age=9-10');assert.equal(free.status,200);assert.equal(((await free.text()).match(/class="badge">Gratuit/g)||[]).length,4);
  assert.equal((await req('/resources/povestea-ta-melodia-mea.html')).status,200);
  for(const path of ['/db.js','/accounts.js','/commerce-service.js','/resources/commerce-service.js','/%63ommerce-service.js'])assert.equal((await req(path)).status,404,path);
  process.env.INVENTOPIA_COMMERCE_MODE='live';process.env.INVENTOPIA_SALES_VERIFIED='';assert.equal((await req('/resources/povestea-ta-melodia-mea.html')).status,503);assert.equal((await req('/resources/laborator-ritmuri.html')).status,200);process.env.INVENTOPIA_SALES_VERIFIED='true';
  for(const path of ['/resources/povestea-ta-melodia-mea.html','/povestea-ta-melodia-mea.html'])assert.equal((await req(path)).status,303,path);
  const alias=await req('/masina-transformari.html?moduleId=algoritmi-lingvistici');assert.equal(alias.status,302);assert.match(alias.headers.get('location'),/transformari-cuvinte/);
  assert.equal((await req('/masina-transformari.html')).status,303);
  for(const x of C.items){const expected=P.free[x.moduleId]===x.missionId?200:303;assert.equal((await req(C.link(x,'8-9'))).status,expected,x.missionId);assert.equal((await req(x.pageHref.replace('/resources/','/')+'?moduleId='+x.moduleId+'&missionId=laborator-ritmuri')).status,expected,'root '+x.missionId);}
  assert.equal((await req('/portofolio.html')).status,200);
  assert.equal((await req('/cont/cumpara',{method:'POST',headers:{Origin:'https://other.invalid','Content-Type':'application/x-www-form-urlencoded'},body:'target=complet'})).status,403);
  const login=await req('/cont/conectare',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({login:f.parent.email,password:f.password})});assert.equal(login.status,303);const setCookie=login.headers.get('set-cookie');assert.match(setCookie,/Path=\//);assert.match(setCookie,/HttpOnly/);const token=/robo_account=([a-f0-9]{64})/.exec(setCookie)[1],cookie='robo_account='+token;
  assert.equal((await f.pool.query('SELECT * FROM account_sessions')).rows.length,1);assert.equal((await req('/cont/acces',{headers:{cookie}})).status,200);
  const kidToken=crypto.randomBytes(32).toString('hex');await f.pool.query('INSERT INTO account_sessions(token_hash,account_id,expires_at) VALUES($1,$2,$3)',[crypto.createHash('sha256').update(kidToken).digest('hex'),f.kids[0].id,new Date(Date.now()+3600e3)]);assert.equal((await req('/cont/cumpara',{method:'POST',headers:{cookie:'robo_account='+kidToken,Origin:base,'Content-Type':'application/x-www-form-urlencoded'},body:'target=complet'})).status,403);
  const checkout=await req('/cont/cumpara',{method:'POST',headers:{cookie,Origin:base,'Content-Type':'application/x-www-form-urlencoded'},body:'target=programare-vizuala'});assert.equal(checkout.status,303);const u=new URL(checkout.headers.get('location')),id=u.searchParams.get('attributes[inventopia_order]');const order={id,quote:{target:'programare-vizuala',amountMinor:4900,creditMinor:0}},body=payload(order,f.config);
  const raw=JSON.stringify(body).replace('"id":"'+body.id+'"','"id":'+body.id),sig=crypto.createHmac('sha256',env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET).update(raw).digest('base64'),headers={'Content-Type':'application/json','x-shopify-shop-domain':env.SHOPIFY_INVENTOPIA_DOMAIN,'x-shopify-topic':'orders/paid','x-shopify-hmac-sha256':sig};
  assert.equal((await req('/integrari/shopify',{method:'POST',headers:{...headers,'x-shopify-hmac-sha256':'bad'},body:raw})).status,401);
  const activated=await req('/integrari/shopify',{method:'POST',headers,body:raw});assert.equal(activated.status,200);assert.equal((await activated.json()).status,'activated');assert.equal((await f.pool.query('SELECT provider_order_id FROM inventopia_orders WHERE id=$1',[id])).rows[0].provider_order_id,body.id);
  assert.equal((await req('/resources/povestea-ta-melodia-mea.html',{headers:{cookie}})).status,200);assert.equal((await req('/constructor-povesti.html',{headers:{cookie}})).status,200);assert.equal((await req('/constructor-3d.html',{headers:{cookie}})).status,200);assert.equal((await req('/resources/pod-inteligent.html',{headers:{cookie}})).status,303);
  const duplicate=await req('/integrari/shopify',{method:'POST',headers,body:raw});assert.equal((await duplicate.json()).status,'duplicate');
  const logout=await req('/cont/iesire',{method:'POST',headers:{cookie}});assert.equal(logout.status,303);assert.equal((await req('/resources/povestea-ta-melodia-mea.html',{headers:{cookie}})).status,303);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));database.pool=null;for(const k of Object.keys(env))if(originalEnv[k]===undefined)delete process.env[k];else process.env[k]=originalEnv[k];}
});
