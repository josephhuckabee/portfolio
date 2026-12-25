const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const width of [390,1440])for(const path of ['/','/work.html','/case-studies/historical-glass-museum.html']){
  const page=await browser.newPage({viewport:{width,height:900},isMobile:width===390,deviceScaleFactor:width===390?2:1,hasTouch:width===390});
  await page.addInitScript(()=>{
   window.metrics={LCP:0,CLS:0,event:0};
   new PerformanceObserver(list=>{for(const e of list.getEntries())metrics.LCP=Math.round(e.startTime)}).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)metrics.CLS+=e.value}).observe({type:'layout-shift',buffered:true});
   new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.interactionId)metrics.event=Math.max(metrics.event,e.duration)}).observe({type:'event',durationThreshold:16});
  });
  await page.goto('http://localhost:3000'+path);
  await page.waitForTimeout(1000);
  await page.locator('.theme').click();
  if(path==='/work.html')await page.locator('[data-filter=art-direction]').click();
  await page.waitForTimeout(350);
  const measures=await page.evaluate(()=>({...metrics,transferKiB:Math.round([...performance.getEntriesByType('resource'),...performance.getEntriesByType('navigation')].reduce((s,r)=>s+r.transferSize,0)/1024)}));
  console.log(width,path,JSON.stringify(measures));
  await page.close();
 }
 }finally{await browser.close()}
})();
