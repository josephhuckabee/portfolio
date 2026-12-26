'use strict';
const {randomBytes,createHmac,timingSafeEqual}=require('node:crypto');
const {isIP}=require('node:net');
const {limit,readFields,validate,mailbox}=require('../scripts/contact-validation');
const hostname=new URL(require('../scripts/site-origin')).hostname;
const apex=hostname.replace(/^www\./,'');
const recipient='info@'+apex;
const ttl=600000;
const entries=new Map();
const salt=randomBytes(32);
const digest=(text,key=salt)=>createHmac('sha256',key).update(text).digest('base64url');

function reserve(key,max){
 const current=entries.get(key);
 if(current&&current.until>Date.now())return ++current.count<=max;
 if(entries.size>=5000)return false;
 const entry={count:1,until:Date.now()+ttl};
 entries.set(key,entry);
 setTimeout(()=>{if(entries.get(key)===entry)entries.delete(key)},ttl).unref();
 return true;
}

// Stateless form timing works across Vercel instances. No cookies or visitor IDs.
function issue(key){
 const value=Date.now()+'_'+randomBytes(16).toString('hex');
 return value+'_'+digest('start:'+value,key);
}
function validTicket(value,key){
 const match=/^(\d{13})_([0-9a-f]{32})_([\w-]{43})$/.exec(value);
 if(!match)return false;
 const age=Date.now()-Number(match[1]);
 const expected=digest('start:'+match[1]+'_'+match[2],key);
 return age>=2000&&age<ttl&&timingSafeEqual(Buffer.from(expected),Buffer.from(match[3]));
}
function configured(env){
 const from=(env.CONTACT_FROM_EMAIL||'').trim();
 const address=mailbox(from.match(/^[\p{L}\p{N} .'-]+<([^<>]+)>$/u)?.[1]||from);
 const keys=[env.TURNSTILE_SITE_KEY,env.TURNSTILE_SECRET];
 return env.CONTACT_ENABLED==='true'&&env.TURNSTILE_ENABLED==='true'&&
   env.RESEND_API_KEY&&env.CONTACT_HASH_KEY?.length>=32&&
   address&&(address.endsWith('@'+apex)||address.endsWith('.'+apex))&&
   keys.every(k=>k&&/^[\w-]+$/.test(k)&&!/^\dx0{10,}/.test(k))&&keys[0]!==keys[1];
}
const messages={
 200:'Thank you. Your message was accepted for delivery.',
 400:'Please check the form fields and use plain text.',
 403:'Return to the contact page and verify before sending.',
 405:'Use the contact form to send a message.',
 409:'This message is being processed or was recently accepted. Please wait before trying again.',
 413:'This message is too large. Use at most 3,000 characters.',
 415:'Use the contact form to send a message.',
 428:'Please verify again before sending, or contact me on LinkedIn.',
 429:'Too many attempts. Please try again in ten minutes or use LinkedIn.',
 502:'Delivery could not be confirmed. Try again later or use LinkedIn.',
 503:'The contact form is temporarily unavailable. Please try again later or use LinkedIn.'
};
async function verify(secret,token,ticket){
 const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
   body:new URLSearchParams({secret,response:token})
 });
 if(!response.ok)throw Error();
 const result=await response.json();
 if(result['error-codes']?.some(code=>['missing-input-secret','invalid-input-secret','internal-error','bad-request'].includes(code)))throw Error();
 return result.success===true&&result.hostname===hostname&&result.action==='contact'&&result.cdata===ticket;
}
async function deliver(env,key,{name,email,subject,message}){
 // Never address an email to an unverified visitor or put free text into headers.
 const mail={from:env.CONTACT_FROM_EMAIL.trim(),to:[recipient],subject:'Portfolio inquiry',
   text:'Name: '+name+'\nReply address (unverified): '+email+'\nSubject: '+subject+'\n\n'+message};
 // Preserve international local parts as text without requiring SMTPUTF8 from the provider.
 if(/^[\x21-\x7e]+$/.test(email))mail.reply_to=email;
 const response=await fetch('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'contact-'+key},
   body:JSON.stringify(mail)
 });
 if(!response.ok||!(await response.json()).id)throw Error();
}

module.exports=async function contact(req,res){
 const env=process.env;
 const respond=(status,extra={})=>{
   res.statusCode=status;
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Robots-Tag','noindex');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Cross-Origin-Resource-Policy','same-origin');
   if(status===429)res.setHeader('Retry-After','600');
   if(status===405)res.setHeader('Allow','POST');
   if((req.headers.accept||'').includes('text/html')){
     res.setHeader('Content-Type','text/html; charset=utf-8');
     return res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Contact | Joseph Huckabee</title><link rel="stylesheet" href="/style.css"></head><body><main class="policy"><h1>Contact</h1><p>${messages[status]}</p><p><a href="/contact.html">Back to Contact</a> · <a href="https://www.linkedin.com/in/josephhuckabee" rel="noopener noreferrer">LinkedIn</a></p></main></body></html>`);
   }
   res.setHeader('Content-Type','application/json; charset=utf-8');
   return res.end(JSON.stringify({ok:status===200,message:messages[status],...extra}));
 };
 try{
   if(req.method!=='POST')return respond(405);
   const headers=req.headers;
   const intent=headers['x-contact-intent'];
   const allowed=req.localPreview===true?headers.origin==='http://'+headers.host:
     headers.host===hostname&&headers.origin==='https://'+hostname;
   if(!allowed||!['start','send'].includes(intent)||
      (headers['sec-fetch-site']&&headers['sec-fetch-site']!=='same-origin'))return respond(403);
   if(!/^application\/x-www-form-urlencoded(?:;\s*charset=utf-8)?$/i.test(headers['content-type']||'')||
      headers['content-encoding'])return respond(415);
   if(Number(headers['content-length'])>limit)return respond(413);
   const ip=env.VERCEL==='1'?headers['x-real-ip']:req.socket?.remoteAddress;
   if(!isIP(ip))return respond(503);
   if(!reserve(digest(intent+':'+ip),intent==='start'?15:10))return respond(429);
   let body;
   try{body=await readFields(req)}catch(err){return respond(err instanceof RangeError?413:400)}
   if(req.localPreview===true||!configured(env))return respond(503);
   if(intent==='start'){
     if(Object.keys(body).length)return respond(400);
     return respond(200,{message:'Verification ready.',siteKey:env.TURNSTILE_SITE_KEY,ticket:issue(env.CONTACT_HASH_KEY)});
   }
   const token=body['cf-turnstile-response'],ticket=body.ticket;
   if(!token||token.length>2048||!validTicket(ticket,env.CONTACT_HASH_KEY))return respond(428);
   const data=validate(body);
   if(data.errors)return respond(400,{errors:data.errors});
   // Reserve before asynchronous work to stop concurrent replay on this instance.
   if(!reserve(digest('token:'+token),1))return respond(428);
   if(!await verify(env.TURNSTILE_SECRET,token,ticket))return respond(428);
   const {name,email,subject,message}=data;
   const key=digest(JSON.stringify([name,email,subject,message]),env.CONTACT_HASH_KEY);
   const duplicate=digest('body:'+email.toLowerCase()+'\n'+message.toLowerCase().replace(/\s+/gu,' '));
   if(!reserve(duplicate,1))return respond(409);
   if(!reserve(digest('mail:'+email.toLowerCase()),3)||!reserve(digest('verified:'+ip),5)||
      !reserve(digest('repeat:'+message.toLowerCase().replace(/\s+/gu,' ')),3)){
     entries.delete(duplicate);
     return respond(429);
   }
   try{await deliver(env,key,data)}catch{
     entries.delete(duplicate);
     return respond(502);
   }
   return respond(200);
 }catch{return respond(503)}
};
