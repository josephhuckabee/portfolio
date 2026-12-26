'use strict';
const assert=require('node:assert/strict');
const contact=require('../api/contact');
const hostname='www.josephhuckabee.com';
const headers={origin:'https://'+hostname,host:hostname,'sec-fetch-site':'same-origin',
 'x-contact-intent':'send','content-type':'application/x-www-form-urlencoded;charset=UTF-8'};
const valid={name:'María 李',email:'test+design@example.org',subject:'Web design',message:'Please share your availability.'};
const env={RESEND_API_KEY:'mock',CONTACT_FROM_EMAIL:'Portfolio <contact@'+hostname+'>',CONTACT_HASH_KEY:'x'.repeat(32),
 CONTACT_ENABLED:'true',TURNSTILE_ENABLED:'true',TURNSTILE_SECRET:'mock-secret',TURNSTILE_SITE_KEY:'public-test',VERCEL:'0'};
const token='cf-turnstile-response';
let counter=0,clock=Date.now(),ticket;
const outgoing=[],checks=[];
let verifyResult={},mode='';
async function post(body,changes={},ip){
 const req={method:'POST',socket:{remoteAddress:ip||'192.0.2.'+(++counter)},body,...changes,headers:{...headers,...changes.headers}};
 let raw;
 const responseHeaders={};
 const res={setHeader(k,v){responseHeaders[k]=v},end(v){raw=v}};
 await contact(req,res);
 assert.equal(responseHeaders['Cache-Control'],'no-store');
 assert(!/mailto:|@josephhuckabee[.]com|linkedin/i.test(raw));
 assert(!raw.includes(env.TURNSTILE_SECRET)&&!raw.includes('provider detail'));
 if(req.headers.accept==='text/html')return {code:res.statusCode,raw};
 const data=JSON.parse(raw);
 assert.equal(data.ok,res.statusCode===200);
 if(res.statusCode===405)assert.equal(responseHeaders.Allow,'POST');
 if(res.statusCode===429)assert.equal(responseHeaders['Retry-After'],'600');
 return {code:res.statusCode,...data};
}
const payload=(fields={})=>({...valid,ticket,[token]:'token-'+(++counter),...fields});
const start=async(ip)=>post('',{headers:{'x-contact-intent':'start'}},ip);
const expect=async(promise,expected)=>assert.equal((await promise).code,expected);

async function test(){
 Object.assign(process.env,env);
 Date.now=()=>clock;
 global.fetch=async(url,options)=>{
   assert.equal(options.method,'POST');
   assert.equal(options.redirect,'error');
   if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
     const fields=Object.fromEntries(options.body);
     assert.deepEqual(Object.keys(fields).sort(),['response','secret']);
     assert.equal(fields.secret,env.TURNSTILE_SECRET);
     checks.push(fields.response);
     if(mode==='offline')throw Error('provider detail');
     return {ok:mode!=='http',json:async()=>({success:true,action:'contact',hostname,cdata:ticket,...verifyResult})};
   }
   assert.equal(url,'https://api.resend.com/emails');
   const mail=JSON.parse(options.body);
   assert.deepEqual(mail.to,['info@'+hostname.slice(4)]);
   assert.equal(mail.from,env.CONTACT_FROM_EMAIL);
   assert.equal(mail.subject,'Portfolio inquiry');
   for(const k of ['html','bcc','cc','attachments','headers'])assert(!(k in mail));
   outgoing.push({key:options.headers['Idempotency-Key'],mail});
   if(mode==='timeout')throw Error('provider detail');
   return {ok:mode!=='reject',json:async()=>mode==='missing-id'?{}:{id:'accepted'}};
 };
 for(const method of ['GET','PUT','DELETE','OPTIONS'])await expect(post('',{method}),405);
 for(const change of [{origin:''},{origin:'https://example.org'},{host:'example.org'},{'sec-fetch-site':'cross-site'},
    {'x-contact-intent':undefined},{'x-contact-intent':'other'}])await expect(post('',{headers:change}),403);
 for(const type of ['text/plain','multipart/form-data','application/json'])
   await expect(post('',{headers:{'content-type':type}}),415);
 await expect(post('',{headers:{'content-length':'40001'}}),413);
 await expect(post(Buffer.alloc(40001)),413);
 await expect(post(undefined,{async *[Symbol.asyncIterator](){yield Buffer.alloc(30000);yield Buffer.alloc(10001)}}),413);
 for(const [name,value] of [['CONTACT_ENABLED','false'],['TURNSTILE_ENABLED','false'],['TURNSTILE_SECRET',''],
    ['TURNSTILE_SITE_KEY',''],['TURNSTILE_SECRET','1x'+'0'.repeat(31)+'AA'],['CONTACT_HASH_KEY','weak'],
    ['CONTACT_FROM_EMAIL','sender@example.org'],['RESEND_API_KEY','']]){
   process.env[name]=value;
   await expect(start(),503);
   await expect(post(valid),503);
   process.env[name]=env[name];
 }
 const form=await start();
 assert.equal(form.code,200);
 assert.equal(form.siteKey,'public-test');
 ticket=form.ticket;
 assert(ticket);
 await expect(post(payload()),428);
 clock+=2000;
 for(const obj of [{ticket:''},{ticket:'x'+ticket},{ticket:ticket.slice(0,-2)+'--'},{[token]:''},{[token]:'x'.repeat(2049)}])
   await expect(post(payload(obj)),428);
 await expect(post('name=a&name=b'),400);
 for(const email of ['x','x@y','a..b@example.org','@example.org','a@-example.org','a@example..org',
   'a@example.org,other@example.org','a@ex_ample.org','a@example.org\r\nCc: x@example.org','a'.repeat(65)+'@example.org'])
   await expect(post(payload({email})),400);
 for(const fields of [{website:'bot'},{name:['a']},{name:' '},{subject:'x'},{message:'short'},{message:'x'.repeat(3001)},
   {subject:'bad\nheader'},{name:'test\u202e'},{message:'<script>alert(1)</script>'},{subject:'<b>sale</b>'},
   {name:'aBcDeFghIjKl',subject:'mnOpQrStUvWx',message:'aaBBccDDeeFF'},
   {message:'hello '.repeat(9)},{message:'https://example.org '.repeat(6)},
   {file:'x'},{from:'x'},{to:'x'},{cc:'x'},{bcc:'x'},{reply_to:'x'}])await expect(post(payload(fields)),400);
 assert.equal(checks.length,0);
 for(const result of [{success:false},{success:false,'error-codes':['timeout-or-duplicate']},{action:'other'},
    {hostname:'wrong.example.org'},{cdata:'unrelated'}]){
   verifyResult=result;
   await expect(post(payload()),428);
 }
 verifyResult={success:false,'error-codes':['invalid-input-secret']};
 await expect(post(payload()),503);
 verifyResult={};
 for(mode of ['offline','http'])await expect(post(payload()),503);
 mode='';
 assert.equal(outgoing.length,0);
 const good=payload();
 await expect(post(new URLSearchParams(good).toString()),200);
 assert.equal(checks.at(-1),good[token]);
 assert.equal(outgoing.length,1);
 assert.equal(outgoing[0].mail.reply_to,valid.email);
 assert(outgoing[0].mail.text.includes(valid.name));
 await expect(post(good),428);
 await expect(post(payload({subject:'Different subject'})),409);
 const parallel=payload({message:'Parallel inquiry'});
 const results=await Promise.all([post(parallel),post(parallel)]);
 assert.deepEqual(results.map(x=>x.code).sort(),[200,428]);
 assert.equal(outgoing.length,2);
 await expect(post(payload({name:'王',email:'name@bücher.de',subject:'关于合作',message:'请问您下周有时间吗？'})),200);
 assert.equal(outgoing.at(-1).mail.reply_to,'name@xn--bcher-kva.de');
 await expect(post(payload({email:'利用者@例え.テスト',subject:'制作の相談',message:'デザインの相談をしたいです。'})),200);
 assert(!outgoing.at(-1).mail.reply_to);
 assert(outgoing.at(-1).mail.text.includes('利用者@'));
 await expect(post(payload({name:"O’Connor",email:'other@example.org',message:'هل يمكننا مناقشة هذا المشروع؟'})),200);
 for(let i=0;i<4;i++)await expect(post(payload({email:'limit@example.org',message:'Contact about project '+i})),i===3?429:200);
 for(let i=0;i<4;i++)await expect(post(payload({email:'repeat'+i+'@example.org',message:'Identical campaign message'})),i===3?429:200);
 for(let i=0;i<6;i++)await expect(post(payload({email:'ip'+i+'@example.org',message:'Project request number '+i}),{},'198.51.100.1'),i===5?429:200);
 process.env.VERCEL='1';
 for(let i=0;i<11;i++)await expect(post(valid,{headers:{'x-real-ip':'198.51.100.2'}}),i===10?429:428);
 process.env.VERCEL='0';
 for(let i=0;i<16;i++)await expect(start('198.51.100.3'),i===15?429:200);
 for(mode of ['timeout','reject','missing-id']){
   const retry={email:mode+'@example.org',message:'Check delivery for '+mode};
   await expect(post(payload(retry)),502);
   const key=outgoing.at(-1).key;
   mode='';
   await expect(post(payload(retry)),200);
   assert(key&&outgoing.at(-1).key===key);
 }
 const html=await post({message:'<script>bad</script>'},{headers:{accept:'text/html','x-contact-intent':undefined}});
 assert.equal(html.code,403);assert(!html.raw.includes('<script>'));
 clock+=600001;
 await expect(post(payload()),428);
 await expect(start('198.51.100.3'),200);
 console.log('Contact checks passed: request boundaries, validation, timing, Turnstile, replay, quotas, mail, retries and privacy');
}
test().catch(error=>{console.error(error);process.exitCode=1});
