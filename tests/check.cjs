'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const projects=require('../projects'),{validate,deployable}=require('../scripts/catalog'),{page}=require('../scripts/render');
const contact=require('../api/contact');
const origin=require('../scripts/site-origin');
const read=file=>fs.readFileSync('_site/'+file,'utf8');
assert(read('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'));
const sitemap=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const canonicals=[];
const files=fs.readdirSync('_site',{recursive:true});
const titles=new Set(),descs=new Set();
for(const file of files){
 assert(!/(\.map|\.md|\.json|\.env|\.git|_includes|internal|projects\.js|content\/|assets\/|2027_HEADSHOT|\.private)/i.test(file),file);
 if(!file.endsWith('.html'))continue;
 const src=read(file);
 if(src.includes('http-equiv="refresh"'))continue;
 const title=src.match(/<title>(.*?)<\/title>/)[1],desc=src.match(/name="description" content="(.*?)"/)[1];
 assert(title&&desc&&!titles.has(title)&&!descs.has(desc));
 titles.add(title);descs.add(desc);
 if(!src.includes('name="robots" content="noindex')){
   const doc=JSON.parse(src.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
   const url=origin+(file==='index.html'?'/':'/'+file);
   assert.equal(doc['@graph'][2].url,url);
   assert(src.includes('rel="canonical" href="'+url+'"'));
   assert(src.includes('property="og:url" content="'+url+'"'));
   assert(src.includes('property="og:image" content="'+origin+'/display/'));
   canonicals.push(url);
 }
 assert(!/ download[ =>]|<iframe|authorNotes|apiKey|https:\/\/fonts\.|To complete —/.test(src));
 for(const [,url] of src.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(url.startsWith('https://'))continue;
   const target=url.split(/[?#]/)[0];
   if(!target)continue;
   assert(files.includes(target==='/'?'index.html':target.slice(1)),file+' '+target);
 }
}
assert.deepEqual(sitemap.sort(),canonicals.sort());
const about=read('about.html');
assert(!about.includes('Selected Editorial Experience'));
for(const html of [about,page('resume',['Résumé','Education'],projects)]){
 const degrees=html.split('>Education</h2>')[1].split(/<\/section>|<h2>/)[0];
 assert(degrees.includes('User Experience Design')&&degrees.includes('Multimedia Production and Design'));
 assert(!/\b\d{4}\b/.test(degrees));
}
assert.equal(titles.size,8+projects.filter(deployable).length+Number(files.includes('resume.html')));
for(const slug of ['devs','nyc-bike-riders','dusk-til-dawn','xplor']){
 const route='/art-direction/'+slug+'.html';
 assert(read('work.html').includes('href="'+route+'"'));
 assert(read('sitemap.xml').includes(route+'</loc>'));
 assert(read(route.slice(1)).includes('/display/'+slug+'-mark-share.jpg'));
}
assert(!read('work.html').includes('selected-logos'));
assert(!read('sitemap.xml').includes('selected-logos'));
for(const visibility of ['draft','protected'])assert(!deployable({...projects[0],visibility}));
assert(!deployable({...projects[0],status:'draft'}));
const unlisted=page('project',['Test','Nonpublic'],projects,{...projects[0],visibility:'unlisted'});
assert(unlisted.includes('noindex')&&!unlisted.includes('og:image'));
for(const change of [{visibility:'unknown'},{live:'http://example.org'},{alt:''},{title:'TBD'},{hero:'unknown'},{metrics:[{verified:false}]}])
 assert.throws(()=>validate([{...projects[0],...change}]));
assert.throws(()=>validate([...projects,projects[0]]));
const mixed={...projects[0],categories:['product-design','art-direction']};
validate([mixed]);assert.equal(page('work',['Work','All'],[mixed]).match(/class="project"/g).length,1);
console.log('Static paths, metadata, visibility and validation checks passed');
const headers={origin,'content-type':'application/x-www-form-urlencoded'};
const publishedHeaders={...headers,host:'www.josephhuckabee.com',origin:'https://www.josephhuckabee.com','sec-fetch-site':'same-origin'};
let ip=1;
const valid={name:'Portfolio test',email:'unit@example.org',subject:'Inquiry',message:'Test only'};
async function post(body={},changes={}){
 const req={method:'POST',headers,socket:{remoteAddress:'192.0.2.'+ip++},body:{...valid,...body},...changes};
 let data;
 const res={setHeader(){},end(v){data=JSON.parse(v)}};
 await contact(req,res);
 assert.equal(data.ok,res.statusCode===200);
 return {code:res.statusCode,...data};
}
(async()=>{
 // These values and fetch exist only inside this isolated test process.
 const outgoing=[];
 const hostname='www.josephhuckabee.com';
 let verification={success:false,'error-codes':['timeout-or-duplicate']};
 const checks=[];
 global.fetch=async(url,options)=>{
  if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
    checks.push(Object.fromEntries(options.body));
    return {ok:true,json:async()=>verification};
  }
  outgoing.push({url,key:options.headers['Idempotency-Key'],mail:JSON.parse(options.body)});
  return {ok:true,json:async()=>({id:'simulated'})};
 };
 process.env.CONTACT_ENABLED='false';
 assert.equal((await post()).code,503);
 delete process.env.CONTACT_TO_EMAIL;
 Object.assign(process.env,{RESEND_API_KEY:'mock',CONTACT_FROM_EMAIL:'sender@example.org',CONTACT_HASH_KEY:'x'.repeat(32),CONTACT_ENABLED:'true',TURNSTILE_ENABLED:'false'});
 for(const [change,code] of [[{method:'GET'},405],[{headers:{...headers,origin:'https://example.org'}},403],[{headers:{...headers,'content-length':'50001'}},413],[{headers:{...headers,'content-type':'text/plain'}},415]])assert.equal((await post({},change)).code,code);
 for(const obj of [{email:'no'},{name:' '},{message:'x'.repeat(3001)},{website:'filled'},{subject:'test\nbad'},{name:['bad']},{file:'x'}])assert.equal((await post(obj)).code,400);
 assert.equal(outgoing.length,0);
 const accepted=await post();
 assert.equal(accepted.code,200);
 assert.equal(accepted.confirmationSent,true);
 assert.match(accepted.message,/check your email/i);
 assert.equal((await post()).code,409);
 assert.equal(outgoing.length,2);
 const [inquiry,receipt]=outgoing;
 const inbox='info@josephhuckabee.com';
 for(const {url,key,mail} of outgoing){
   assert.equal(url,'https://api.resend.com/emails');
   assert(key);assert(!mail.html);
   assert.equal(mail.from,process.env.CONTACT_FROM_EMAIL);
 }
 assert.notEqual(inquiry.key,receipt.key);
 assert.deepEqual(inquiry.mail.to,[inbox]);
 assert.equal(inquiry.mail.reply_to,valid.email);
 assert(inquiry.mail.text.includes(valid.message));
 assert.deepEqual(receipt.mail.to,[valid.email]);
 assert.equal(receipt.mail.reply_to,inbox);
 assert.match(receipt.mail.subject,/Thanks/);
 assert.match(receipt.mail.text,/Joseph Huckabee/);
 assert.equal(receipt.mail.headers['Auto-Submitted'],'auto-generated');
 for(const field of [valid.name,valid.subject,valid.message])assert(!JSON.stringify(receipt.mail).includes(field));
 process.env.CONTACT_TO_EMAIL='old-recipient@example.org';
 const body=new URLSearchParams({...valid,email:'www@example.org',website:''}).toString();
 for(const change of [{origin:'https://www.josephhuckabee.com.example.org'},{origin:'http://www.josephhuckabee.com'},{'sec-fetch-site':'cross-site'}]){
   assert.equal((await post({},{body,headers:{...publishedHeaders,...change}})).code,403);
 }
 assert.equal((await post({},{body,headers:publishedHeaders})).code,200);
 assert.equal(outgoing.length,4);
 assert.deepEqual(outgoing[2].mail.to,[inbox]);
 assert.deepEqual(outgoing[3].mail.to,['www@example.org']);
 assert.equal(outgoing[3].mail.text,receipt.mail.text);
 const shared={socket:{remoteAddress:'192.0.2.160'}};
 for(let i=0;i<4;i++)assert.equal((await post({email:'case'+i+'@example.org'},shared)).code,i===3?429:200);
 Object.assign(process.env,{TURNSTILE_ENABLED:'true',TURNSTILE_SECRET:'mock',TURNSTILE_SITE_KEY:'public-test'});
 const formHTML=page('contact',['Contact','Test'],projects);
 assert(formHTML.includes('data-sitekey="public-test"'));
 assert(!formHTML.includes(process.env.TURNSTILE_SECRET));
 const alt={email:'second@example.org'},published={headers:publishedHeaders};
 const challenge=await post(alt,published);
 assert.equal(challenge.code,428);
 assert.equal(challenge.siteKey,'public-test');
 assert(!JSON.stringify(challenge).includes(process.env.TURNSTILE_SECRET));
 assert.equal(checks.length,0);
 alt['cf-turnstile-response']='test-token';
 assert.equal((await post(alt,published)).code,428);
 assert.deepEqual(checks,[{secret:'mock',response:'test-token'}]);
 verification={success:true,hostname:'example.org',action:'contact'};
 assert.equal((await post(alt,published)).code,428);
 verification={success:true,hostname,action:'other'};
 assert.equal((await post(alt,published)).code,428);
 verification={success:false,'error-codes':['invalid-input-secret']};
 assert.equal((await post(alt,published)).code,503);
 assert.equal(outgoing.length,10);
 verification={success:true,hostname,action:'contact'};
 assert.equal((await post(alt,published)).code,200);
 assert.equal(outgoing.length,12);
 let calls=0;
 global.fetch=async()=>{calls++;throw Error('private')};
 assert.equal((await post({...alt,email:'offline@example.org'},published)).code,503);
 assert.equal(calls,1);
 delete process.env.TURNSTILE_SECRET;
 assert.equal((await post({email:'missing@example.org'},published)).code,503);
 assert.equal(calls,1);
 process.env.TURNSTILE_ENABLED='false';
 assert(!page('contact',['Contact','Test'],projects).includes('public-test'));
 calls=0;
 const failure=await post({email:'failure@example.org'});assert.equal(failure.code,502);assert(!failure.message.includes('private'));
 assert.equal(calls,1);
 const warnings=[],warn=console.warn;
 console.warn=(...args)=>warnings.push(args);
 try{
   for(const mode of ['rejection','timeout','missing-id']){
     const retry={email:mode+'@example.org'};
     calls=0;
     global.fetch=async()=>{
       if(++calls===1)return {ok:true,json:async()=>({id:'accepted'})};
       if(mode==='timeout')throw Error('private');
       return {ok:mode==='missing-id',json:async()=>({})};
     };
     const partial=await post(retry);
     assert.equal(partial.code,200);assert.equal(partial.confirmationSent,false);
     assert(!partial.message.includes('Check your email'));
     assert.equal((await post(retry)).code,409);
     assert.equal(calls,2);
   }
 }finally{console.warn=warn}
 assert.equal(warnings.length,3);
 assert(!/private|example.org|Test only/.test(JSON.stringify(warnings)));
 console.log('Mocked inquiry, confirmation, validation, origin, throttling, replay, challenge and provider failure checks passed');
})();
