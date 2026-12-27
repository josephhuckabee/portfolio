// Offline asset preparation only. Uses an installed Chrome and local Playwright.
const {chromium} = require('playwright-core');
const fs = require('node:fs');
// Individual logo boards keep the lettering clear of the frame edges.
const marks = {
  'devs-mark':['devs_logo.png',1200,'#151415'],
  'nyc-bike-riders-mark':['bike_logo.png',1200,'white'],
  'dusk-til-dawn-mark':['images/art-direction/dusk-still.png',1200,'#151415'],
  'xplor-mark':['xxpp.png',1200,'white']
};
const marksOnly = process.argv.includes('--marks');
const screens = {
  'hair-tablet-portfolio':['images/web-design/hair-tablet-portfolio.png',1546],
  'hair-tablet-services':['images/web-design/hair-tablet-services.png',1582],
  'hair-mobile-light':['images/web-design/hair-mobile-light.png',1206],
  'hair-mobile-dark':['images/web-design/hair-mobile-dark.png',1206],
  'hair-mobile-menu':['images/web-design/hair-mobile-menu.png',1206],
  'hair-mobile-services':['images/web-design/hair-mobile-services.png',1206],
  'hair-mobile-highlights':['images/web-design/hair-mobile-highlights.png',1206],
  'hair-mobile-contact':['images/web-design/hair-mobile-contact.png',1206],
  'hair-sent':['images/web-design/hair-sent.png',1206],
  'hair-retry':['images/web-design/hair-retry.png',1206],
  'hair-missing':['images/web-design/hair-missing.png',1206]
};
const files = {
  ...screens,
  'now-roaming':['images/web-design/now-roaming.jpg',1600],
  ...marks,
  'joseph-huckabee': ['images/portrait.jpg',714],
  'historical-glass-museum':['images/web-design/historical-glass-museum.jpg',1600],
  'hair-color-portfolio':['images/web-design/hair-color-portfolio.jpg',1600],
  'hair-homepage-dark':['images/web-design/hair-homepage.png',1600,'#15191f'],
  sirius:['images/web-design/sirius.jpg',1600],
  anthropos:['images/web-design/anthropos.jpg',1600],
  'hair-gallery':['images/web-design/hair-gallery.jpg',1440],
  'museum-building':['case-studies/assets/historical-glass-museum/museum-building.jpg',780],
  'pet-pricing':['petplaces_port.jpeg',1560],
  'sirius-identity':['sirius.png',1100,'#100f0f'],
  'anthropos-identity':['ant_logo.png',1200,'#100f0f'],
  devs:['devs_logo.png',940,'#151415'],
  'nyc-bike-riders':['bike_logo.png',1100,'white'],
  'dusk-til-dawn':['images/art-direction/dusk-still.png',960,'#151415'],
  xplor:['xxpp.png',1050,'white'],
  'selected-logos':[['devs_logo.png','bike_logo.png','images/art-direction/dusk-still.png','xxpp.png'],1440]
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
 try {
  const pg=await browser.newPage({offline:true});
  // Keep independently exported WebP screenshots when rebuilding the other images.
  const existing=JSON.parse(fs.readFileSync('display/sizes.json'));
  const manifest=marksOnly?existing:Object.fromEntries(Object.entries(existing).filter(([,v])=>v.format==='webp'));
  fs.mkdirSync('display',{recursive:true});
  for(const [id,[source,max,bg]] of Object.entries(marksOnly?marks:files)){
   const sources=[source].flat().map(file=>'data:image/'+(file.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(file,'base64'));
   const {w,h,outputs}=await pg.evaluate(async({id,sources,max,bg})=>{
    const imgs=await Promise.all(sources.map(async s=>{const i=new Image();i.src=s;await i.decode();return i}));
    const outputs={};
    const mark=id.endsWith('-mark');
    const ratio=id==='hair-homepage-dark'?1600/1340:mark?1200/630:imgs.length===4?4/3:imgs[0].width/imgs[0].height;
    function render(w,h,matte){
     const c=document.createElement('canvas');c.width=w;c.height=h;
     const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
     ctx.fillStyle=matte;ctx.fillRect(0,0,w,h);
     const multi=imgs.length===4;
     const aw=multi?w/2:w,ah=multi?h/2:h;
     imgs.forEach((i,n)=>{
      const x=n%2*aw,y=Math.floor(n/2)*ah;
      if(multi||bg){ctx.fillStyle=bg||(n%2?'#fff':'#151415');ctx.fillRect(x,y,aw,ah)}
      if(mark){
       // The supplied cycling logo contains a blank margin at the right.
       const sw=id==='nyc-bike-riders-mark'?1066:i.width;
       const scale=.79*aw/sw;
       ctx.drawImage(i,0,0,sw,i.height,(aw-sw*scale)/2,(ah-i.height*scale)/2,sw*scale,i.height*scale);
       return;
      }
      const scale=Math.min(aw/i.width,ah/i.height)*(multi?(n===2?0.97:0.79):1);
      ctx.drawImage(i,x+(aw-i.width*scale)/2,y+(ah-i.height*scale)/2,i.width*scale,i.height*scale);
     });
     return c;
    }
    for(const w of [480,960,max].filter(n=>n<=max)){
     const c=render(w,Math.round(w/ratio),'#f6f1e8');
     outputs[w+'.webp']=c.toDataURL('image/webp',.91);
     if(w===max)outputs['display.jpg']=c.toDataURL('image/jpeg',.9);
    }
    if(!Object.hasOwn(screens,id) && id!=='hair-color-portfolio' && (mark||!/identity|building|gallery|^devs$|nyc-bike|^dusk|^xplor/.test(id)))
      outputs['share.jpg']=render(1200,630,'#f6f1e8').toDataURL('image/jpeg',.9);
    if(id==='joseph-huckabee')for(const size of [32,180,512]){
      const c=document.createElement('canvas');c.width=c.height=size;
      const i=imgs[0];c.getContext('2d').drawImage(i,0,0,i.width,i.width,0,0,size,size);
      outputs['icon'+size+'.png']=c.toDataURL('image/png');
    }
    return {w:max,h:Math.round(max/ratio),outputs};
   },{id,sources,max,bg});
   manifest[id]={w,h,widths:[]};
   for(const [name,data] of Object.entries(outputs)){
    fs.writeFileSync('display/'+id+'-'+name,Buffer.from(data.split(',')[1],'base64'));
    if(name.endsWith('.webp'))manifest[id].widths.push(parseInt(name));
   }
  }
  fs.writeFileSync('display/sizes.json',JSON.stringify(manifest,null,2)+'\n');
 } finally {await browser.close()}
})();
