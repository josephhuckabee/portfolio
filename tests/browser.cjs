'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.REPORT_DIR||'/private/tmp/jh-portfolio-review';
const host='http://localhost:3000';
const widths=[320,375,390,430,767,768,769,1023,1024,1025,1279,1280,1281,1440,1512,1919,1920,1921,2560,3440];
const origin=require('../scripts/site-origin');
const routes=[...fs.readFileSync('_site/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,value])=>{
 const url=new URL(value);
 assert.equal(url.origin,origin);
 return url.pathname;
});
assert(routes.includes('/') && routes.includes('/work.html'));
routes.push('/missing/path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const problems=[];
 try{
 const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'light',viewport:{width:1440,height:900}});
 page.setDefaultTimeout(4200);
 page.on('pageerror',e=>problems.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))problems.push(m.text().slice(0,180))});
 await page.route('**/*',r=>{if(new URL(r.request().url()).origin!==host){problems.push(r.request().url());return r.abort()}return r.continue()});
 const go=async r=>page.goto(host+r,{waitUntil:'load'});
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const viewport=async (width,height=900)=>{await page.setViewportSize({width,height});await settle()};
 const snap=name=>page.screenshot({path:dir+'/audit-'+name+'.jpg',quality:86});
 const checkLayout=async label=>{
  const result=await page.evaluate(()=>{
    const $=s=>document.querySelector(s),rect=s=>$(s).getBoundingClientRect();
    const errors=[];
    if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow '+document.documentElement.scrollWidth);
    const nav=rect('.mast nav'),toggle=rect('.theme');
    if(rect('main').top+1<rect('.mast').bottom||
       (nav.right>toggle.left+1&&nav.bottom>toggle.top+1&&toggle.bottom>nav.top+1))errors.push('header');
    if($('picture.portrait')){
      const photo=$('picture.portrait img'),r=photo.getBoundingClientRect();
      const intro=rect('.intro,.about-intro'),copy=rect('.intro>div,.about-title');
      if(Math.abs(r.height-r.width*photo.naturalHeight/photo.naturalWidth)>1||
         Math.abs(rect('picture.portrait').height-r.height)>1)errors.push('portrait proportions');
      if(r.right>intro.right+1||r.left<intro.left-1||r.bottom>intro.bottom+1||
         (r.left<copy.right&&r.top<copy.bottom))errors.push('portrait placement');
      if(innerWidth>=768&&(r.width<intro.width*.25||r.width>intro.width*.36))errors.push('portrait scale '+r.width);
    }
    if($('#projects')){
      const expected=innerWidth<768?1:innerWidth<1024?2:innerWidth<1280?3:innerWidth<1920?4:6;
      const n=getComputedStyle($('#projects')).gridTemplateColumns.split(' ').length;
      if(n!==expected)errors.push('columns '+n);
      for(const el of document.querySelectorAll('.project:not([hidden]) .thumb')){
        const r=el.getBoundingClientRect();
        if(Math.abs(r.width/r.height-4/3)>.02)errors.push('ratio');
        if(n===1&&Math.abs(el.parentElement.getBoundingClientRect().width-rect('#projects').width)>1)errors.push('width');
      }
    }
    return errors;
  });
  if(result.length)problems.push([label,result]);
 };
 const audit=async label=>{
  const issues=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target[0]).slice(0,3),v.nodes[0]?.failureSummary]));
  if(issues.length)problems.push([label,issues]);
 };
 for(const route of ['/work.html',...routes.filter(r=>r!=='/work.html')]){
   const res=await go(route);assert.equal(res.status(),route.includes('missing')?404:200);
   const policy=res.headers()['content-security-policy'];
   assert(policy.includes("frame-ancestors 'none'"));
   if(route==='/contact.html'){
     assert(policy.includes("script-src 'self' https://challenges.cloudflare.com;"));
     assert(policy.includes("frame-src https://challenges.cloudflare.com;"));
   }else{
     assert(!policy.includes('cloudflare.com'));
     assert(policy.includes("frame-src 'none'"));
   }
   assert.deepEqual(await page.locator('.mast a').allTextContents(),['Home','Work','About','Contact']);
   const broken=await page.evaluate(async()=>{
     const errors=[];
     for(const a of document.links)if(a.origin!==location.origin&&(!a.rel.includes('noopener')||!a.rel.includes('noreferrer')||a.target!=='_blank'))errors.push(a.href);
     await Promise.all(Array.from(document.images).filter(im=>im.src).map(async im=>{im.loading='eager';try{await im.decode()}catch{errors.push(im.src)}}));
     if(document.querySelector('.unavailable'))errors.push('image fallback');
     return errors;
   });
   if(broken.length)problems.push([route,broken]);
   assert.equal(await page.locator('a[href^="mailto:"], a[href*="linkedin.com"]').count(),0);
   if(['/about.html','/accessibility.html','/privacy.html','/copyright.html'].includes(route))
     assert(await page.locator('main a[href="/contact.html"]').isVisible());
   if(!await page.evaluate(()=>!!window.axe))await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));
   for(const width of widths){
    await viewport(width,width===320?568:900);
    await checkLayout([route,width]);
    await page.locator('.theme').click();await settle();await checkLayout([route,width,'alternate']);
    await page.locator('.theme').click();await settle();
    if([320,1440].includes(width)||route==='/work.html'&&[390,768,1024,1920].includes(width)){
     for(const theme of ['light','dark']){
       if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('.theme').click();
       await settle();await audit([route,width,theme]);
       if(['/work.html','/','/about.html','/art-direction/dusk-til-dawn.html','/case-studies/historical-glass-museum.html','/contact.html'].includes(route)&&[1440,390,320].includes(width))await snap((route.split('/').pop()||'home')+width+theme);
     }
    }
   }
   if(route==='/'||route==='/about.html'){
    for(const [w,h] of [[320,568],[360,640],[375,667],[390,720],[390,844],[430,785],[430,932],[607,900],[608,900],[667,375],[844,390],[1280,720]]){
     await viewport(w,h);
     await checkLayout([route,w,h]);
     const photo=await page.locator('picture.portrait img').boundingBox();
     if((route==='/'||h>w)&&(photo.y+photo.height>h+1||photo.width<Math.min(w*.44,180)))problems.push([route,w,h,'portrait fit',photo]);
    }
   }
   await viewport(320,640);
   await page.locator('.menu').press('Enter');
   assert(await page.locator('#navigation').isVisible());
   await page.keyboard.press('Tab');await page.keyboard.press('Escape');
   assert(!await page.locator('#navigation').isVisible());
   assert(await page.locator('.menu').evaluate(b=>b===document.activeElement));
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%';for(const e of document.querySelectorAll('body *'))Object.assign(e.style,{letterSpacing:'.12em',wordSpacing:'.16em',lineHeight:'1.5',...e.matches('p')?{marginBottom:'2em'}:{}})});
   await settle();assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize),'32px');if(route==='/work.html')await snap('large-text');await checkLayout(route+' enlarged');
   console.log(route,problems.length);
 }
 for(const r of require('../vercel.json').redirects){
   await go(r.source);await page.waitForURL(host+r.destination);
 }
 await viewport(390,844);await go('/work.html');
 const n=()=>page.locator('.project:visible').count();
 assert.equal(await n(),9);
 await page.evaluate(()=>window.identityTest=1);
 await page.locator('[data-filter=product-design]').press('Enter');assert.equal(await n(),4);
 await page.locator('[data-filter=art-direction]').press('Space');assert.equal(await n(),5);
 assert.equal(await page.evaluate(()=>window.identityTest),1);
 await page.goBack();assert.equal(await n(),4);await page.goForward();assert.equal(await n(),5);
 for(const filter of ['product-design','art-direction']){
   await page.locator('[data-filter='+filter+']').click();
   const links=await page.locator('.project:visible').evaluateAll(cards=>cards.map(a=>a.href));
   await page.locator('.project:visible').first().click();
   await page.waitForURL(links[0]);
   assert.equal(await page.locator('[data-sibling]').first().evaluate(a=>a.href),links.at(-1));
   await page.locator('[data-sibling]').last().press('Enter');
   await page.waitForURL(links[1]);
   await page.locator('[data-back]').first().click();
   await page.waitForURL(host+'/work.html?category='+filter);
   await page.locator('[data-filter='+filter+'][aria-pressed=true]').waitFor();
   assert.equal(await n(),links.length);
 }
 await page.locator('#pet-pricing').click();
 await page.locator('[data-back]').first().click();await settle();
 assert.equal(await n(),5);assert(await page.locator('#pet-pricing').evaluate(el=>document.activeElement===el));
 for(const slug of ['devs','nyc-bike-riders','xplor','dusk-til-dawn']){
   const card=page.locator('#'+slug);
   const title=await card.locator('h2').textContent();
   await card.click();
   assert.equal(await page.locator('h1').textContent(),title);
   assert.equal(new URL(page.url()).pathname,'/art-direction/'+slug+'.html');
   await page.locator('.cover .enlarge').click();assert(await page.locator('dialog').isVisible());
   await page.keyboard.press('Escape');assert(!await page.locator('dialog').isVisible());
   await page.waitForFunction(()=>document.activeElement.matches('.cover .enlarge'));
   if(slug==='dusk-til-dawn'){
     await page.locator('[data-motion]').click();await page.locator('.animation').evaluate(el=>el.decode());
     await page.locator('[data-motion]').click();assert(await page.locator('.hero').isVisible());
   }
   await page.locator('[data-back]').first().click();await settle();
   assert.equal(await n(),5);
 }
 await go('/contact.html');
 const send=page.locator('[type=submit]');
 await send.press('Enter');
 assert.equal(await page.locator('[aria-invalid=true]').count(),4);
 assert(await page.locator('#name').evaluate(el=>el===document.activeElement));
 assert.equal(await page.locator('[name=website]').isVisible(),false);
 assert.equal(await page.getByRole('status').count(),1);
 await page.locator('#name').fill('María 李');
 for(const value of ['name@bücher.de','デザイン','Keep this draft']){
   await page.keyboard.press('Tab');
   await page.keyboard.insertText(value);
 }
 await send.press('Enter');
 await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('unavailable'));
 assert.equal(await page.locator('#message').inputValue(),'Keep this draft');
 assert(await send.isEnabled());
 assert.match(await send.innerText(),/retry sending/i);
 await page.route('**/api/contact',r=>r.fulfill({status:429,contentType:'text/html',body:'Rate limited'}),{times:1});
 await send.press('Enter');
 await page.getByText(/Too many attempts/).waitFor();
 assert.equal(await page.locator('#message').inputValue(),'Keep this draft');
 let attempts=0,loads=0,starts=0;
 await page.route('**/api/contact',r=>{
   const request=r.request();
   if(request.headers()['x-contact-intent']==='start'){
     assert(!request.postData());
     starts++;
     return r.fulfill({json:{ok:true,siteKey:'public-test',ticket:'id_'+starts}});
   }
   assert.equal(request.headers()['x-contact-intent'],'send');
   attempts++;
   const fields=new URLSearchParams(request.postData());
   assert.deepEqual(fields.getAll('cf-turnstile-response'),['fresh']);
   assert.equal(fields.get('ticket'),'id_'+starts);
   assert.equal(fields.get('email'),'name@bücher.de');
   assert.equal(fields.get('subject'),'デザイン');
   if(attempts===1)return r.fulfill({status:400,json:{ok:false,errors:{message:'Use plain text.'},message:'Check your fields.'}});
   return r.fulfill({json:{ok:true,message:'Verified and accepted'}});
 });
 await page.route('https://challenges.cloudflare.com/turnstile/**',r=>{
   loads++;
   return r.fulfill({contentType:'application/javascript',body:`
     window.turnstile={
       render(el,options){window.options=options;return 'test-widget'},
       remove(){window.options=null}
     };`});
 });
 const startWidget=async()=>{
   await send.press('Enter');
   await page.waitForFunction(()=>window.options?.action==='contact');
   assert.equal(await page.evaluate(()=>window.options.cData),'id_'+starts);
 };
 for(const event of ['error-callback','expired-callback','timeout-callback']){
   await startWidget();
   await page.evaluate(event=>{window.options.callback('old');window.options[event]()},event);
   await page.waitForFunction(()=>!document.querySelector('[type=submit]').disabled);
   assert.equal(attempts,0);
   assert.equal(await page.locator('#message').inputValue(),'Keep this draft');
 }
 await startWidget();
 await page.evaluate(()=>window.options.callback('fresh'));
 assert(await send.isDisabled());
 await page.getByText('Use plain text.',{exact:true}).waitFor();
 assert(await page.locator('#message').evaluate(el=>el===document.activeElement));
 assert.equal(await page.locator('#message').inputValue(),'Keep this draft');
 await page.locator('#message').fill('Updated message');
 await startWidget();
 await page.evaluate(()=>window.options.callback('fresh'));
 await page.evaluate(()=>document.getElementById('contact').requestSubmit());
 await page.getByText('Verified and accepted',{exact:true}).waitFor();
 assert.equal(attempts,2);assert.equal(loads,1);
 assert.equal(await page.locator('#message').inputValue(),'');
 assert(await page.locator('#contact-fallback').isHidden());
 await page.evaluate(()=>localStorage.clear());await page.emulateMedia({colorScheme:'dark',forcedColors:'active'});
 await go('/work.html');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await checkLayout('forced');
 await viewport(844,390);await checkLayout('rotated');
 const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:640}});
 await plain.goto(host+'/contact.html');
 assert(await plain.locator('[type=submit]').isDisabled());
 assert.equal(await plain.locator('#contact [required]:visible').count(),4);
 assert(await plain.locator('#contact-fallback').isVisible());
 assert((await plain.locator('main').ariaSnapshot()).includes('Sending is unavailable'));
 await plain.goto(host+'/work.html');assert.equal(await plain.locator('.project:visible').count(),9);assert.equal(await plain.locator('#navigation a:visible').count(),4);
 await plain.goto(host+'/art-direction/dusk-til-dawn.html');assert.equal(await plain.locator('.cover img:visible').count(),1);
 for(const route of ['/README.md','/case-studies/content/sirius.json','/2027_HEADSHOT.png','/display/','/projects.js','/.env','/templates/case-study.md']){
   const r=await page.request.get(host+route);assert.equal(r.status(),404,route);
 }
 await page.emulateMedia({media:'print',forcedColors:'none'});await go('/case-studies/sirius.html');
 assert(!await page.locator('.mast').isVisible());assert(await page.locator('footer p').isVisible());
 await page.emulateMedia({media:'screen',colorScheme:'light'});await go('/work.html');
 await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
 await page.route('**/display/sirius-*',r=>r.abort());
 await go('/work.html');
 await page.locator('#sirius').scrollIntoViewIfNeeded();
 await page.locator('#sirius .unavailable').waitFor();assert(await page.locator('#sirius h2').isVisible());
 console.log('Interaction checks passed',browser.version());
 }finally{
  fs.writeFileSync(dir+'/browser-issues.json',JSON.stringify(problems,null,2));console.log(JSON.stringify(problems.slice(0,3)));if(problems.length)process.exitCode=1;
  await browser.close();
 }
})();
