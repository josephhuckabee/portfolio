'use strict';
const fs=require('node:fs');
const {origin,labels,sizes,asset,external}=require('./catalog');
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const template=(name,fields)=>fs.readFileSync('_includes/'+name+'.html','utf8').replace(/\{\{(\w+)\}\}/g,(_,key)=>{
  if(!Object.hasOwn(fields,key))throw Error('Missing template field '+key);
  return fields[key];
});
const pathFor=p=>'/'+(p.type==='study'?'case-studies':'art-direction')+'/'+p.slug+'.html';
const pageURL=id=>id==='index'?'/':'/'+id+'.html';
const link=(label,url)=>url?`<a href="${e(external(url))}" rel="noopener noreferrer" target="_blank">${e(label)} <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>`:'';
const cardSizes='(min-width:1920px) 15vw,(min-width:1280px) 24vw,(min-width:1024px) 32vw,(min-width:768px) 48vw,100vw';
function image(id,alt,size,priority=false,cls=''){
 const {w,h,widths}=sizes[id];
 const source=ext=>`<source type="image/${ext}" srcset="${widths.map(n=>asset(id+'-'+n+'.'+ext)+' '+n+'w').join(', ')}" sizes="${size}">`;
 return `<picture class="${cls}">${source('avif')}${source('webp')}<img src="${asset(id+'-display.jpg')}" alt="${e(alt)}" width="${w}" height="${h}" draggable="false" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"></picture>`;
}
function portrait(id){
 const stacked=id==='index'?'37.99rem':'47.99rem';
 const desktop=id==='about'?'(min-width:64rem) min(33vw,29rem), ':'';
 return image('joseph-huckabee','Joseph Huckabee wearing a dark shirt and necklaces in front of a brick wall',`${desktop}(max-width:${stacked}) min(68vw,19rem), min(30vw,26rem)`,true,'portrait');
}
function cards(items){
 return items.map((p,i)=>`<a class="project" id="${p.slug}" href="${pathFor(p)}" data-categories="${p.categories.join(' ')}">
    <div class="thumb ${p.type} pos-${p.position||'center'}">${image(p.thumbnail,p.thumbAlt||p.alt,cardSizes,i===0)}${p.watermark?'<span class="mark" aria-hidden="true">© Joseph Huckabee</span>':''}</div>
    <h2>${e(p.title)}</h2>
    <p>${p.categories.map(c=>labels[c]).join(' / ')}${p.year?' <span>'+e(p.year)+'</span>':''}</p>
  </a>`).join('\n');
}
function facts(p){
 const fields={
   role:'Role',year:'Year',timeline:'Timeline',industry:'Industry',
   projectType:'Project type',designStrategy:'Design strategy',team:'Team',
   collaborators:'Collaborators',responsibilities:'Responsibilities',
   deliverable:'Deliverable',tools:'Tools',credits:'Credits',projectStatus:'Status'
 };
 return '<dl>'+Object.entries(fields).filter(([k])=>p[k]).map(([k,l])=>`<div><dt>${l}</dt><dd>${e(p[k])}</dd></div>`).join('')+'</dl>';
}
function metrics(p){
 if(!p.metrics?.length)return '';
 return '<section class="metrics" aria-label="Evidence">'+p.metrics.map(m=>`<div><h2>${e(m.kind)}</h2><strong>${m.baseline?e(m.baseline)+' → ':''}${e(m.value)}</strong><p>${e(m.label)}</p><small>${e(m.period)} · ${e(m.source)} · ${e(m.method)}</small></div>`).join('')+'</section>';
}
function motionButton(file){
 return file?'<button type="button" hidden data-motion="'+asset(file)+'">Play animation</button>':'';
}
function gallery(p){
 const picker=p.type==='gallery';
 const pieces=[...(p.pieces||[]),...(p.gallery||[])].filter(q=>picker||q.image!==p.hero);
 const tabs=picker?`<div role="group" aria-label="Choose a logo" class="chooser" hidden>${pieces.map((q,i)=>`<button type="button" aria-controls="piece-${i}" aria-pressed="${!i}">${e(q.title)}</button>`).join('')}</div>`:'';
 const art=pieces.map((q,i)=>{
   const picture=q.image?image(q.image,q.alt,'(min-width:1440px) 1200px, 94vw'):'';
   const zoom=picture&&p.type!=='study'?`<button type="button" class="enlarge" hidden aria-haspopup="dialog">Enlarge <span class="sr">${e(q.title||q.alt)}</span> +</button>`:'';
   const motion=motionButton(q.motion);
   return `<figure id="piece-${i}" class="piece ${q.layout||'landscape'}">${picture}<figcaption>${q.title?'<h2>'+e(q.title)+'</h2>':''}${q.caption?'<p>'+e(q.caption)+'</p>':''}${zoom}${motion}</figcaption></figure>`;
 }).join('\n');
 const videos=(p.videos||[]).map(v=>`<figure class="full"><video controls playsinline preload="none" aria-label="${e(v.title)}" src="${asset(v.file)}"><track kind="captions" src="${asset(v.captions)}" label="English" srclang="en" default></video><figcaption>${e(v.transcript)}</figcaption></figure>`).join('');
 return art||videos?tabs+'<div class="visuals">'+art+videos+'</div>':'';
}
function detail(p,items){
 const study=p.type==='study';
 const i=items.indexOf(p);
 // Keep the complete sequence as the no-script default. A filtered visit
 // uses the matching sequence in the same order as the Work gallery.
 function to(step,label){
   const neighbor=list=>pathFor(list[(list.indexOf(p)+step+list.length)%list.length]);
   const alternatives=p.categories.map(category=>{
     const group=items.filter(item=>item.categories.includes(category));
     return `data-${category}="${group.length>1?neighbor(group):''}"`;
   });
   return `<a href="${neighbor(items)}" data-sibling ${alternatives.join(' ')}>${label}</a>`;
 }
 const back='<a class="back" href="/work.html" data-back>← Back to Work</a>';
 const actions=link('View Live Site',p.live)+link('Read Full Case Study',p.study)+link('View Figma Prototype',p.prototype)+link('View Publication',p.publication);
 const hero=image(p.hero,p.alt,'(min-width:1650px) 1500px, 94vw',true,'hero');
 const zoom=!study?'<button type="button" class="enlarge" hidden aria-haspopup="dialog">Enlarge artwork +</button>':'';
 return template(study?'case-study':'art-direction',{
   back,hero:'<figure class="cover">'+hero+(p.motion?'<div class="cover-controls">'+zoom+motionButton(p.motion)+'</div>':zoom)+(p.watermark?'<span class="mark">© Joseph Huckabee</span>':'')+'</figure>',
   heading:`<header class="title"><p class="eyebrow">${p.tags.map(e).join(' / ')}</p><h1>${e(p.title)}</h1><p>By Joseph Huckabee</p></header>`,
   story:study?['problem','approach','solution'].map(key=>`<h2>${key[0].toUpperCase()+key.slice(1)}</h2><p>${e(p[key])}</p>`).join(''):`<p>${e(p.description)}</p><h2>Concept</h2><p>${e(p.concept)}</p>`,
   facts:facts(p),metrics:metrics(p),gallery:gallery(p),links:actions?'<div class="actions resources">'+actions+'</div>':'',
   pager:'<nav class="pager" aria-label="Project navigation">'+(i>=0&&items.length>1?to(-1,'← Previous project')+back+to(1,'Next project →'):back)+'</nav>'
 });
}
function page(id,info,items,p){
 const [title,description,sections]=info;
 const path=p?pathFor(p):pageURL(id),url=origin+path;
 const active=p?'work':id;
 const nav=['index','work','about','contact'].map(k=>`<li><a href="${pageURL(k)}"${active===k?' aria-current="'+(p?'location':'page')+'"':''}>${k==='index'?'Home':k[0].toUpperCase()+k.slice(1)}</a></li>`).join('');
 const share=p?.social||p?.hero||(id==='work'?items[0]?.hero:null)||'joseph-huckabee';
 const alt=p?.socialAlt||p?.alt||(id==='work'?items[0]?.alt:null)||'Joseph Huckabee wearing a dark shirt and necklaces in front of a brick wall';
 const photo=origin+asset(share+'-share.jpg');
 const privatePage=id==='404'||id==='resume'||p?.visibility==='unlisted';
 const person={'@type':'Person','@id':origin+'/#joseph',name:'Joseph Huckabee',jobTitle:'Multidisciplinary Designer',homeLocation:{'@type':'City',name:'New York City'},url:origin+'/about.html',knowsAbout:['Product Design','User Experience','Art Direction','Human-Computer Interaction']};
 const site={'@type':'WebSite','@id':origin+'/#site',url:origin+'/',name:'Joseph Huckabee',author:{'@id':person['@id']}};
 const doc={'@type':({about:'ProfilePage',work:'CollectionPage',contact:'ContactPage'})[id]||'WebPage',url,name:title,description,isPartOf:{'@id':site['@id']},author:{'@id':person['@id']},primaryImageOfPage:{'@type':'ImageObject',url:photo,caption:alt,width:1200,height:630}};
 if(id==='about')doc.mainEntity={'@id':person['@id']};
 if(id==='work')doc.mainEntity={'@type':'ItemList',itemListElement:items.map((q,i)=>({'@type':'ListItem',position:i+1,name:q.title,url:origin+pathFor(q)}))};
 if(p){
  doc.mainEntity={'@type':'CreativeWork',name:p.title,description:p.description,creator:{'@id':person['@id']},image:photo,url,datePublished:p.published,dateModified:p.updated};
  doc.breadcrumb={'@type':'BreadcrumbList',itemListElement:['Home','Work',p.title].map((name,i)=>({'@type':'ListItem',name,position:i+1,item:[origin+'/',origin+'/work.html',url][i]}))};
 }
 const json=JSON.stringify({'@context':'https://schema.org','@graph':[site,person,doc]}).replaceAll('<','\\u003c');
 const social={title,description,image:photo,'image:alt':alt};
 const meta=`<title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta name="author" content="Joseph Huckabee">
  ${privatePage?'<meta name="robots" content="noindex, nofollow, noarchive">':`<link rel="canonical" href="${url}">
  <meta property="og:type" content="${p?'article':'website'}">
  <meta property="og:url" content="${url}">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${Object.entries(social).map(([key,s])=>`<meta property="og:${key}" content="${e(s)}"><meta name="twitter:${key}" content="${e(s)}">`).join('\n  ')}
  <script type="application/ld+json">${json}</script>`}`;
 let main;
 if(p)main=detail(p,items);
 else if(id==='resume')main=template('resume',{});
 else if(sections)main=`<article class="policy"><h1>${e(title.split(' | ')[0])}</h1><p>${id==='accessibility'?'Accessibility review':'Updated'} December 26, 2026</p>${sections.map(([a,b])=>`<h2>${e(a)}</h2><p>${e(b)}</p>`).join('')}<p><a href="/contact.html">Open the contact form</a></p></article>`;
 else if(id==='404')main='<div class="policy"><p class="eyebrow">404</p><h1>Page not found</h1><p>This page may have moved. <a href="/">Return home</a> or <a href="/work.html">browse all work</a>.</p></div>';
 else main=template(id==='index'?'home':id,{portrait:portrait(id),resume:process.env.SHOW_RESUME==='true'?'<a href="/resume.html">View résumé</a>':'',cards:id==='work'?cards(items):'',count:items.length+(items.length===1?' project':' projects'),empty:items.length?'hidden':''});
 const script=p?(p.type==='study'?null:'art'):['work','contact'].includes(id)?id:null;
 return template('project-page',{nav,meta,main,kind:p?'detail '+p.type:id,scripts:script?'<script defer src="/'+script+'.js"></script>':'',year:new Date().getFullYear()});
}
module.exports={page,pathFor,pageURL};
