'use strict';
// Run against scripts/preview.js. All providers and form requests are intercepted.
const {chromium,firefox,webkit,devices}=require('playwright-core');
const assert=require('node:assert/strict');
const url='http://localhost:3000/contact.html';
const profiles=[
 ['Chrome',chromium,{channel:'chrome'},{}],
 ['Android emulation',chromium,{channel:'chrome'},devices['Pixel 7']],
 ['Firefox strict',firefox,{firefoxUserPrefs:{'privacy.trackingprotection.enabled':true,'network.cookie.cookieBehavior':2}},{}],
 ['WebKit',webkit,{},{}],
 ['iPhone emulation',webkit,{},devices['iPhone 13']]
];
if(process.env.EDGE_PATH)profiles.push(['Edge',chromium,{executablePath:process.env.EDGE_PATH},{}]);
async function run([name,engine,options,device]){
 const browser=await engine.launch({headless:true,...options});
 try{
   for(const mode of ['off','blocked','retry']){
     const page=await browser.newPage({...device,javaScriptEnabled:mode!=='off'});
     page.setDefaultTimeout(9000);
     let calls=0,posts=0,widgets=0;
     const errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.route('**/*',r=>{
       const req=r.request(),u=new URL(req.url());
       if(u.hostname==='challenges.cloudflare.com'){
         if(++widgets===1)return r.abort('blockedbyclient');
         return r.fulfill({contentType:'application/javascript',body:`
           window.turnstile={
             render(el,opts){
               if(opts.appearance!=='interaction-only')throw Error();
               setTimeout(()=>opts.callback('verified'),30);
               return 'test';
             },
             remove(){}
           };`});
       }
       if(u.origin!==new URL(url).origin)return r.abort();
       if(mode==='blocked'&&u.pathname==='/contact.js')return r.abort('blockedbyclient');
       if(u.pathname!=='/api/contact')return r.continue();
       calls++;
       if(req.headers()['x-contact-intent']==='start'){
         assert(!req.postData());
         return r.fulfill({json:{ok:true,siteKey:'test',ticket:'t'+calls}});
       }
       const params=new URLSearchParams(req.postData());
       assert.equal(params.get('cf-turnstile-response'),'verified');
       assert.equal(params.get('ticket'),'t'+(calls-1));
       assert.equal(params.get('message'),'Keep my inquiry');
       posts++;
       if(posts===1)return r.fulfill({status:428,json:{ok:false,message:'Verify again'}});
       return r.fulfill({json:{ok:true,message:'Accepted'}});
     });
     await page.goto(url);
     const submit=page.locator('[type=submit]'),message=page.locator('#message');
     assert.equal(await page.locator('#contact [required]:visible').count(),4);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     for(const [id,value] of Object.entries({name:'李',email:'test@example.org',subject:'Inquiry',message:'Keep my inquiry'})){
       await page.locator('#'+id).fill(value);
     }
     assert.equal(calls+widgets,0);
     const alternative=page.locator('#contact-fallback a');
     if(mode!=='retry'){
       assert(await submit.isDisabled());
       assert(await alternative.isVisible());
     }else{
       for(const expected of ['Verification is unavailable','Verify again','Accepted']){
         await submit.click();
         await page.locator('#feedback').filter({hasText:expected}).waitFor();
         assert.equal(await message.inputValue(),expected==='Accepted'?'':'Keep my inquiry');
         assert.equal(await alternative.isVisible(),expected!=='Accepted');
         assert(await message.isEditable());
         assert(await submit.isEnabled());
       }
       assert.equal(posts,2);assert.equal(calls,5);
     }
     assert.deepEqual(errors,[]);
     await page.close();
   }
   console.log(name,browser.version(),'passed');
 }finally{await browser.close()}
}
(async()=>{
 for(const profile of profiles)try{await run(profile)}catch(error){console.error(profile[0],error);process.exitCode=1}
})();
