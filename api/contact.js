'use strict';
const siteOrigin=require('../scripts/site-origin');
const recipient='info@josephhuckabee.com';
// A visitor can enter someone else's address. Never forward form content to it.
const confirmation={
 subject:'Thanks for reaching out to Joseph Huckabee',
 text:`Hi,

Thanks for getting in touch through my portfolio. I’ve received your message. If you’d like to add anything, just reply to this email.

Best,
Joseph Huckabee

If you didn’t submit a message at josephhuckabee.com, you can ignore this email.`,
 headers:{'Auto-Submitted':'auto-generated','X-Auto-Response-Suppress':'All'},
 reply_to:recipient
};
// The published site redirects the apex domain to www.
const contactOrigins=new Set([siteOrigin,'https://www.'+new URL(siteOrigin).hostname]);
const {randomBytes,createHmac}=require('node:crypto');
const {isIP}=require('node:net');
const ttl=600000,limit=40000,events=new Map(),sent=new Map();
const salt=randomBytes(32);
function expire(map,key,entry){
 map.set(key,entry);
 const timer=setTimeout(()=>{if(map.get(key)===entry)map.delete(key)},ttl);
 timer.unref();
}
const hash=(value,key=salt)=>createHmac('sha256',key).update(value).digest('hex');
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const errors={
 400:'Check your name, email, subject and message. Leave the extra field blank.',
 403:'This request could not be verified. Return to Contact and try again.',
 405:'Use the contact form to send a message.',
 409:'This message is already being processed or was recently accepted. Please wait before trying again.',
 413:'This message is too large. Use at most 3,000 characters.',
 415:'Use the contact form to send a message.',
 428:'Please complete the extra verification or contact me on LinkedIn.',
 429:'Too many attempts. Please try again in ten minutes or use LinkedIn.',
 502:'Delivery could not be confirmed. Try again later or use LinkedIn.',
 503:'Email is temporarily unavailable. Please use LinkedIn or try again later.'
};
async function parse(req){
 let body=req.body;
 if(body==null){
   const chunks=[];let bytes=0;
   for await(const chunk of req){
     bytes+=Buffer.byteLength(chunk);
     if(bytes>limit)throw new RangeError();
     chunks.push(Buffer.from(chunk));
   }
   body=Buffer.concat(chunks).toString();
 }
 if(Buffer.isBuffer(body))body=body.toString();
 if(Buffer.byteLength(typeof body==='string'?body:JSON.stringify(body))>limit)throw new RangeError();
 if(typeof body==='string'){
   const params=new URLSearchParams(body);
   if([...params.keys()].some(k=>params.getAll(k).length!==1))throw Error();
   body=Object.fromEntries(params);
 }
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error();
 const fields=['name','email','subject','message','website','cf-turnstile-response'];
 for(const [key,value] of Object.entries(body)){
   if(!fields.includes(key)||typeof value!=='string'||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))throw Error();
   if(key!=='message'&&/[\r\n\u2028\u2029]/.test(value))throw Error();
 }
 const [name,email,subject,message,trap,token]=fields.map(k=>(body[k]||'').trim());
 if(!name||name.length>100||!subject||subject.length>150||!message||message.length>3000||
    trap||token.length>2048||email.length>254||!/^[-a-zA-Z0-9.!#$%&'*+/=?^_`{|}~]+@[a-zA-Z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email))throw Error();
 return {name,email,subject,message,token};
}
function attempts(key,now){
 const entry=events.get(key)||{expires:now+ttl,count:0};
 entry.count++;
 if(entry.count===1)expire(events,key,entry);
 return entry.count;
}
async function sendEmail(env,key,mail,timeout){
 const result=await fetch('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(timeout),
   headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':key},
   body:JSON.stringify({from:env.CONTACT_FROM_EMAIL,...mail})
 });
 if(!result.ok||!(await result.json()).id)throw Error();
}
module.exports=async function contact(req,res){
 const env=process.env;
 const respond=(status,extra={})=>{
   const ok=status===200;
   const message=errors[status]||(extra.confirmationSent
     ?'Thank you. Your message was sent. Check your email for a confirmation.'
     :'Thank you. Your message was accepted for delivery.');
   res.statusCode=status;
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Robots-Tag','noindex');
   if(status===429)res.setHeader('Retry-After','600');
   if(status===405)res.setHeader('Allow','POST');
   if((req.headers.accept||'').includes('text/html')){
     res.setHeader('Content-Type','text/html; charset=utf-8');
     return res.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Contact | Joseph Huckabee</title><link rel="stylesheet" href="/style.css"><main class="policy"><h1>${ok?'Message accepted':'Check your message'}</h1><p>${escape(message)}</p><p><a href="/contact.html">Back to Contact</a> · <a href="https://www.linkedin.com/in/josephhuckabee" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p><a href="/">Home</a> · <a href="/work.html">Work</a> · <a href="/about.html">About</a></main></html>`);
   }
   res.setHeader('Content-Type','application/json; charset=utf-8');
   return res.end(JSON.stringify({ok,message,...extra}));
 };
 if(req.method!=='POST')return respond(405);
 const local=req.localPreview===true;
 const origin=req.headers.origin;
 const allowed=local?origin==='http://'+req.headers.host:contactOrigins.has(origin);
 if(!allowed||req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return respond(403);
 if((req.headers['content-type']||'').split(';')[0].trim()!=='application/x-www-form-urlencoded')return respond(415);
 if(Number(req.headers['content-length'])>limit)return respond(413);
 const now=Date.now();
 for(const map of [events,sent]){
   for(const [k,v] of map)if(v.expires<=now)map.delete(k);
   if(map.size>=5000)return respond(429);
 }
 const trusted=env.VERCEL==='1'?req.headers['x-real-ip']:null;
 const ip=trusted&&isIP(trusted)?trusted:req.socket.remoteAddress;
 const count=attempts(hash('ip:'+ip),now);
 if(count>10)return respond(429);
 let data;
 try{data=await parse(req)}catch(err){return respond(err instanceof RangeError?413:400)}
 const {name,email,subject,message,token}=data;
 const key=hash(JSON.stringify([name,email.toLowerCase(),subject,message]),env.CONTACT_HASH_KEY||salt);
 if(sent.has(key))return respond(409);
 if(attempts(hash('mail:'+email.toLowerCase()),now)>6)return respond(429);
 if(local||env.CONTACT_ENABLED!=='true'||!env.RESEND_API_KEY||!env.CONTACT_FROM_EMAIL||!env.CONTACT_HASH_KEY||env.CONTACT_HASH_KEY.length<32)return respond(503);
 if(env.TURNSTILE_ENABLED==='true'){
   if(!env.TURNSTILE_SITE_KEY||!env.TURNSTILE_SECRET)return respond(503);
   const challenge=()=>respond(428,{siteKey:env.TURNSTILE_SITE_KEY});
   if(!token)return challenge();
   try{
     const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
       method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
       body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token})
     });
     const result=await verify.json();
     if(!verify.ok||result['error-codes']?.some(code=>['missing-input-secret','invalid-input-secret','internal-error','bad-request'].includes(code)))return respond(503);
     if(result.success!==true||result.hostname!==new URL(origin).hostname||result.action!=='contact')return challenge();
   }catch{return respond(503)}
 }else if(count>=4)return respond(429);
 if(sent.has(key))return respond(409);
 expire(sent,key,{expires:now+ttl});
 try{
   await sendEmail(env,'contact-'+key,{to:[recipient],reply_to:email,
     subject:'Portfolio inquiry — '+subject,text:'From '+name+' <'+email+'>\n\n'+message},9000);
 }catch{
   sent.delete(key);
   return respond(502);
 }
 // Keep the accepted inquiry marked as sent even if its receipt fails.
 try{
   await sendEmail(env,'confirmation-'+key,{...confirmation,to:[email]},4000);
 }catch{
   console.warn('Contact inquiry accepted, but the confirmation email may not have been sent.');
   return respond(200,{confirmationSent:false});
 }
 return respond(200,{confirmationSent:true});
};
