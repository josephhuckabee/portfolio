'use strict';
// Opt-in live widget smoke test. Only the public Cloudflare test widget goes online.
// Both API phases are intercepted locally. No production secrets or emails.
const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const width of [320,390,1440]){
 const page=await browser.newPage({viewport:{width,height:820}});
 page.setDefaultTimeout(18000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.text().slice(0,220))});
 page.on('requestfailed',r=>console.log(new URL(r.url()).origin,r.failure()?.errorText));
 let widgetRequests=0,posts=0;
 await page.route('**/*',r=>{
  let u=new URL(r.request().url());
  if(u.hostname==='challenges.cloudflare.com'){widgetRequests++;return r.continue()}
  if(u.origin!=='http://127.0.0.1:3000')return r.abort();
  if(u.pathname==='/api/contact'){
    if(r.request().headers()['x-contact-intent']==='start'){
      assert(!r.request().postData());
      return r.fulfill({json:{ok:true,ticket:'test_ticket',siteKey:'1x00000000000000000000AA'}});
    }
    const params=new URLSearchParams(r.request().postData());
    assert.equal(params.get('ticket'),'test_ticket');
    assert(params.get('cf-turnstile-response'));assert.equal(params.getAll('cf-turnstile-response').length,1);
    posts++;return r.fulfill({json:{ok:true,message:'Accepted'}});
  }
  return r.continue();
 });
 const resp=await page.goto('http://127.0.0.1:3000/contact.html');
 assert(resp.headers()['content-security-policy'].includes('frame-src https://challenges.cloudflare.com'));
 for(const [id,val] of Object.entries({name:'Test',email:'test@example.org',subject:'Test',message:'Local only'}))await page.locator('#'+id).fill(val);
 assert.equal(widgetRequests,0);assert.equal(posts,0);
 await page.locator('[type=submit]').click();
 await page.waitForFunction(()=>!document.querySelector('[type=submit]').disabled);
 const message=await page.locator('#feedback').textContent();
 console.log(width,message,widgetRequests,errors);
 assert.equal(message,'Accepted');assert(widgetRequests>0);
 assert.deepEqual(errors,[]);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.equal(posts,1);assert.equal(await page.locator('#message').inputValue(),'');
 await page.close();
 }
 }finally{await browser.close()}
})();
