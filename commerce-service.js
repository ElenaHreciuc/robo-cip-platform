'use strict';
const crypto=require('crypto');
const P=require('./commerce-policy');
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
const adult=a=>a&&a.status==='active'&&['parent','teacher'].includes(a.role);
function configuration(env=process.env,pool){
  let variants={};try{variants=JSON.parse(env.SHOPIFY_INVENTOPIA_VARIANTS||'{}');}catch{}
  const keys=[...Object.keys(P.free),'complet','complet-8000','complet-3100'];
  const ids=keys.map(k=>variants?.[k]);
  const validVariants=ids.every(id=>typeof id==='string'&&/^[1-9][0-9]{4,19}$/.test(id))&&new Set(ids).size===ids.length;
  const shop=env.SHOPIFY_INVENTOPIA_DOMAIN||'';
  const emailReady=['SMTP_HOST','SMTP_USER','SMTP_PASSWORD','MAIL_FROM'].every(k=>!!env[k]);
  const ready=!!pool&&emailReady&&/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop)&&validVariants&&(env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET||'').length>=24&&env.INVENTOPIA_SALES_VERIFIED==='true';
  const rawMode=env.INVENTOPIA_COMMERCE_MODE||'preview',mode=['live','preview'].includes(rawMode)?rawMode:'paused';
  return {mode,ready:mode!=='paused'&&ready,emailReady,shop,variants,secret:env.SHOPIFY_INVENTOPIA_WEBHOOK_SECRET||''};
}
function minor(value){if(typeof value!=='string'||!/^\d{1,8}(\.\d{1,2})?$/.test(value))return null;const [whole,fraction='']=value.split('.');return Number(whole)*100+Number(fraction.padEnd(2,'0'));}
function verifiedDelivery(raw,signature,secret){if(!Buffer.isBuffer(raw)||!secret||!signature||!(/^[A-Za-z0-9+/]{43}=$/).test(signature))return false;const expected=crypto.createHmac('sha256',secret).update(raw).digest();const received=Buffer.from(signature,'base64');return received.length===expected.length&&crypto.timingSafeEqual(received,expected);}
async function transaction(pool,fn){const c=await pool.connect();try{await c.query('BEGIN');const value=await fn(c);await c.query('COMMIT');return value;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
async function owned(pool,id){return (await pool.query('SELECT * FROM inventopia_licenses WHERE account_id=$1',[id])).rows;}
async function allowed(pool,account,scope,now=new Date()){
  if(!account||account.status!=='active')return false;
  if(account.role==='platform_admin')return true;
  let rows=await owned(pool,account.id);
  if(account.role==='student'){
    rows=(await pool.query("SELECT l.* FROM inventopia_licenses l JOIN inventopia_license_seats s ON s.license_id=l.id JOIN learner_profiles p ON p.id=s.learner_id JOIN accounts a ON a.id=l.account_id WHERE p.account_id=$1 AND a.status='active'",[account.id])).rows;
  }
  return rows.some(l=>l.status==='active'&&new Date(l.starts_at)<=now&&new Date(l.expires_at)>now&&(l.scope==='complet'||l.scope===scope));
}
async function startOrder(pool,a,target,config,now=new Date()){
  if(!adult(a))throw Error('Cumpărarea este disponibilă în contul adultului.');
  if(config.mode!=='live'||!config.ready)throw Error('Plățile nu sunt încă disponibile.');
  return transaction(pool,async c=>{
    await c.query('SELECT id FROM accounts WHERE id=$1 FOR UPDATE',[a.id]);
    const licenses=await owned(c,a.id);
    if(licenses.some(l=>l.status==='refund_hold'&&new Date(l.expires_at)>now))throw Error('Accesul acestei perioade este în verificare. Contactează administratorul înainte de o nouă plată.');
    const q=P.quote(target,licenses,now);
    const key=target==='complet'&&q.creditMinor?'complet-'+q.amountMinor:target;
    const variant=config.variants[key];if(!variant)throw Error('Acest pachet nu este disponibil pentru cumpărare.');
    const id=crypto.randomUUID(),period=q.periodId||crypto.randomUUID();
    await c.query('INSERT INTO inventopia_orders(id,account_id,target,amount_minor,variant_id,period_id,period_expires_at,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[id,a.id,target,q.amountMinor,variant,period,q.expiresAt,now]);
    const url=new URL('https://'+config.shop+'/cart/'+variant+':1');
    url.searchParams.set('attributes[inventopia_order]',id);url.searchParams.set('locale','ro');
    return {id,url:url.href,quote:q};
  });
}
async function paid(pool,payload,config,now=new Date()){
  if(payload.test===true||payload.financial_status!=='paid')return {status:'ignored'};
  const refs=Array.isArray(payload.note_attributes)?payload.note_attributes.filter(x=>x.name==='inventopia_order'):[];
  if(refs.length!==1||!uuid(refs[0].value)||!/^\d+$/.test(String(payload.id||'')))return {status:'ignored'};
  const id=refs[0].value,providerId=String(payload.id);
  return transaction(pool,async c=>{
    const found=(await c.query('SELECT * FROM inventopia_orders WHERE id=$1 FOR UPDATE',[id])).rows[0];
    if(!found)return {status:'ignored'};
    const previous=(await c.query('SELECT id FROM inventopia_orders WHERE provider_order_id=$1',[providerId])).rows[0];
    if(previous)return {status:'duplicate'};
    if(found.status!=='pending')return {status:'review'};
    const refunded=await c.query('SELECT provider_order_id FROM inventopia_refund_orders WHERE provider_order_id=$1',[providerId]);
    if(refunded.rowCount){await c.query("UPDATE inventopia_orders SET status='refund_hold',provider_order_id=$2 WHERE id=$1",[id,providerId]);return {status:'refund_hold'};}
    const a=(await c.query('SELECT id,email,role,status FROM accounts WHERE id=$1 FOR UPDATE',[found.account_id])).rows[0];
    const rows=await owned(c,found.account_id);let q;
    try{q=P.quote(found.target,rows,now);}catch{}
    const items=payload.line_items,line=Array.isArray(items)&&items.length===1?items[0]:null;
    const inTime=now-new Date(found.created_at)<=2*60*60*1000&&now>=new Date(found.created_at);
    const cycleMatches=q&&q.periodId===(found.period_expires_at?found.period_id:null)&&(!q.expiresAt||new Date(q.expiresAt).getTime()===new Date(found.period_expires_at).getTime());
    const valid=adult(a)&&inTime&&q&&cycleMatches&&q.amountMinor===found.amount_minor&&line&&Number(line.quantity)===1&&String(line.variant_id)===found.variant_id&&payload.currency==='RON'&&minor(payload.total_price)===found.amount_minor&&!payload.cancelled_at&&!rows.some(l=>l.status==='refund_hold'&&new Date(l.expires_at)>now);
    if(!valid){await c.query("UPDATE inventopia_orders SET status='review',provider_order_id=$2 WHERE id=$1",[id,providerId]);return {status:'review'};}
    const expires=found.period_expires_at?new Date(found.period_expires_at):P.yearAfter(now);
    await c.query("UPDATE inventopia_orders SET status='paid',provider_order_id=$2,paid_at=$3 WHERE id=$1",[id,providerId,now]);
    const license=(await c.query('INSERT INTO inventopia_licenses(order_id,account_id,period_id,scope,amount_minor,starts_at,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',[id,a.id,found.period_id,found.target,found.amount_minor,now,expires])).rows[0];
    const existing=(await c.query('SELECT s.learner_id FROM inventopia_license_seats s JOIN inventopia_licenses l ON l.id=s.license_id WHERE l.account_id=$1 AND l.period_id=$2',[a.id,found.period_id])).rows;
    for(const learner of [...new Set(existing.map(x=>x.learner_id))].slice(0,P.seats))await c.query('INSERT INTO inventopia_license_seats(license_id,learner_id) VALUES($1,$2)',[license.id,learner]);
    return {status:'activated',licenseId:license.id,expiresAt:expires};
  });
}
async function refund(pool,payload){
  if(!/^\d+$/.test(String(payload.order_id||''))||!payload.id||!Array.isArray(payload.refund_line_items))return {status:'ignored'};
  return transaction(pool,async c=>{
    await c.query('INSERT INTO inventopia_refund_orders(provider_order_id) VALUES($1) ON CONFLICT(provider_order_id) DO NOTHING',[String(payload.order_id)]);
    const order=(await c.query('SELECT * FROM inventopia_orders WHERE provider_order_id=$1 FOR UPDATE',[String(payload.order_id)])).rows[0];
    if(!order)return {status:'ignored'};
    // Review the whole billing period because later upgrades may use its payment credit.
    await c.query("UPDATE inventopia_orders SET status='refund_hold' WHERE account_id=$1 AND period_id=$2",[order.account_id,order.period_id]);
    await c.query("UPDATE inventopia_licenses SET status='refund_hold' WHERE account_id=$1 AND period_id=$2",[order.account_id,order.period_id]);
    return {status:'refund_hold'};
  });
}
async function assignSeats(pool,a,licenseId,learnerIds,now=new Date()){
  if(!adult(a)||!uuid(licenseId)||!Array.isArray(learnerIds)||learnerIds.length>P.seats||new Set(learnerIds).size!==learnerIds.length||!learnerIds.every(uuid))throw Error('Alege maximum două profiluri proprii.');
  return transaction(pool,async c=>{
    const license=(await c.query('SELECT * FROM inventopia_licenses WHERE id=$1 AND account_id=$2 FOR UPDATE',[licenseId,a.id])).rows[0];
    if(!license||license.status!=='active'||new Date(license.expires_at)<=now)throw Error('Licența nu este activă în contul tău.');
    for(const id of learnerIds){const link=await c.query('SELECT learner_id FROM family_links WHERE parent_id=$1 AND learner_id=$2',[a.id,id]);if(!link.rowCount)throw Error('Profilul ales nu aparține familiei tale.');}
    await c.query('DELETE FROM inventopia_license_seats WHERE license_id=$1',[licenseId]);
    for(const id of learnerIds)await c.query('INSERT INTO inventopia_license_seats(license_id,learner_id) VALUES($1,$2)',[licenseId,id]);
  });
}
module.exports={configuration,minor,verifiedDelivery,owned,allowed,startOrder,paid,refund,assignSeats,adult};
