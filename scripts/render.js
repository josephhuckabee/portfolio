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
const arrow='<svg class="arrow" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 8h13m-5-5 5 5-5 5"/></svg>';
const link=(label,url,project='')=>url?`<a href="${e(external(url))}" rel="noopener noreferrer" target="_blank"><span>${e(label)}</span> ${arrow}<span class="sr">${project?' for '+e(project):''} (opens in a new tab)</span></a>`:'';
// These AVIF exports decode but paint blank in Chrome at their largest size.
const webpOnly=new Set(['pet-pricing','hair-gallery','sirius-identity']);
function image(id,alt,size,priority=false,cls=''){
 const {w,h,widths,format}=sizes[id];
 const fallback=asset(format==='webp'?id+'-'+w+'.webp':id+'-display.jpg');
 const source=ext=>`<source type="image/${ext}" srcset="${widths.map(n=>asset(id+'-'+n+'.'+ext)+' '+n+'w').join(', ')}" sizes="${size}">`;
 return `<picture class="${cls}">${format==='webp'||webpOnly.has(id)?'':source('avif')}${source('webp')}<img src="${fallback}" alt="${e(alt)}" width="${w}" height="${h}" draggable="false" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"></picture>`;
}
function portrait(){
 return image('joseph-huckabee','Joseph Huckabee wearing a dark shirt and necklaces in front of a brick wall','(min-width:768px) min(35vw,32rem), min(80vw,22rem)',true,'portrait');
}
const discipline=p=>p.discipline||p.categories.map(c=>labels[c]).join(' / ');
function entry(p,index,tier){
 const level=tier==='archive'?3:2;
 const size=p.slug==='hair-color-portfolio'
   ?'(min-width:768px) min(85vw,94rem), 144vw'
   :{flagship:'(min-width:768px) min(64vw,74rem), 100vw',
     archive:'(min-width:1024px) min(22vw,23rem), (min-width:768px) 33vw, 70vw',
     selected:'(min-width:768px) min(54vw,62rem), 94vw'}[tier];
 const meta=[discipline(p),p.year,p.projectStatus].filter(Boolean);
 const museum=p.slug==='historical-glass-museum';
 const action=museum?'View case study':p.type==='study'?'Case study overview':'View project';
 return `<article class="project" id="${p.slug}" data-tier="${tier}" data-categories="${p.categories.join(' ')}">
    <div class="thumb ${p.type} pos-${p.position||'center'}">${image(p.thumbnail,p.thumbAlt||p.alt,size,index===0)}${p.watermark?'<span class="mark" aria-hidden="true">Copyright Joseph Huckabee</span>':''}</div>
    <div class="caption">
      <p class="metadata"><span class="folio" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span>${meta.map(e).join(' · ')}</span></p>
      <h${level}>${e(p.title)}</h${level}>
      <p>${e(p.description)}</p>${museum?`
      <ul class="museum-highlights">
        ${p.metrics.filter(m=>m.summary).map(m=>`<li><strong>${e(m.value)}</strong> ${e(m.summary)}</li>`).join('\n        ')}
      </ul>`:''}
      <div class="destinations">
        <a class="primary" href="${pathFor(p)}"><span>${action}</span><span class="sr"> for ${e(p.title)}</span> ${arrow}</a>
        ${link('Full case study',p.study,p.title)}${link('Live site',p.live,p.title)}
      </div>
    </div>
  </article>`;
}
function entries(items){
 // Keep the visible sequence, folios, project pager and structured data in sync.
 const groups=[];
 items.forEach((p,i)=>{
   const tier=p.tier||'selected';
   if(tier==='flagship'||groups.at(-1)?.tier!==tier)groups.push({tier,html:[]});
   groups.at(-1).html.push(entry(p,i,tier));
 });
 return groups.map(({tier,html})=>{
   if(tier==='flagship')return html[0];
   if(tier==='archive')return `<section class="archive" aria-labelledby="archive-title">
     <h2 id="archive-title">Project <em>Archive</em></h2>${html.join('\n')}
   </section>`;
   return `<div class="spread composition">${html.join('\n')}</div>`;
 }).join('\n');
}
const paragraphs=copy=>copy.split('\n').map(line=>'<p>'+e(line)+'</p>').join('');

function narrative(p){
 const sections=[['problem','Problem'],['vision','Product vision'],['approach','Approach'],
   ['objectives','Research objectives'],['findings','Research findings'],['competition','Competitive analysis'],
   ['needs','User needs'],['painPoints','Pain points'],['flows','User flows'],['journey','Journey map'],
   ['architecture','Information architecture'],['wireframes','Wireframes'],['exploration','Visual exploration'],
   ['system','Design system'],['prototyping','Prototypes'],['testing','Usability testing'],
   ['accessibility','Accessibility'],['iterations','Iterations'],['solution','Solution'],
   ['outcomes','Outcomes'],['limitations','Limitations'],['reflection','Reflection']];
 const illustrated=new Set(p.screenGroups?.map(group=>group.section));
 if(p.screenGroups?.length)illustrated.add('outcomes');
 return sections.filter(([key])=>p[key]&&!illustrated.has(key)).map(([key,title])=>`<section><h2>${e(p.sectionTitles?.[key]||title)}</h2>${paragraphs(p[key])}</section>`).join('');
}
function facts(p){
 const fields={
   role:'Role',year:'Year',timeline:'Timeline',industry:'Industry',disciplines:'Disciplines',
   projectType:'Project type',designStrategy:'Design strategy',team:'Team',
   collaborators:'Collaborators',responsibilities:'Responsibilities',
   deliverable:'Deliverable',tools:'Tools',credits:'Credits',projectStatus:'Status'
 };
 return '<dl>'+Object.entries(fields).filter(([k])=>p[k]).map(([k,l])=>`<div><dt>${l}</dt><dd>${e(p[k])}</dd></div>`).join('')+'</dl>';
}
function metrics(p){
 if(!p.metrics?.length)return '';
 return '<section class="metrics" aria-label="Evidence">'+p.metrics.map(m=>`<div><h2>${e(m.kind)}</h2><strong>${m.baseline?e(m.baseline)+' to ':''}${e(m.value)}</strong><p>${e(m.label)}</p><small>${e(m.period)} · ${e(m.source)} · ${e(m.method)}</small></div>`).join('')+'</section>';
}
function motionButton(file){
 return file?'<button type="button" hidden data-motion="'+asset(file)+'">Play animation</button>':'';
}
function gallery(p){
 const picker=p.type==='gallery';
 const pieces=[...(p.pieces||[]),...(p.gallery||[])].filter(q=>picker||q.image!==p.hero);
 const tabs=picker?`<div role="group" aria-label="Choose a logo" class="chooser" hidden>${pieces.map((q,i)=>`<button type="button" aria-controls="piece-${i}" aria-pressed="${!i}">${e(q.title)}</button>`).join('')}</div>`:'';
 const art=pieces.map((q,i)=>{
   const size=['full','spread'].includes(q.layout)?'min(92vw,80rem)':'(min-width:768px) min(58vw,48rem), 92vw';
   const picture=q.image?image(q.image,q.alt,size):'';
   const zoom=picture&&p.type!=='study'?`<button type="button" class="enlarge" hidden aria-haspopup="dialog">Enlarge <span class="sr">${e(q.title||q.alt)}</span> +</button>`:'';
   const motion=motionButton(q.motion);
   return `<figure id="piece-${i}" class="piece ${q.layout||'landscape'}">${picture}<figcaption>${q.title?'<h2>'+e(q.title)+'</h2>':''}${q.caption?'<p>'+e(q.caption)+'</p>':''}${zoom}${motion}</figcaption></figure>`;
 }).join('\n');
 const videos=(p.videos||[]).map(v=>`<figure class="full"><video controls playsinline preload="none" aria-label="${e(v.title)}" src="${asset(v.file)}"><track kind="captions" src="${asset(v.captions)}" label="English" srclang="en" default></video><figcaption>${e(v.transcript)}</figcaption></figure>`).join('');
 return art||videos?tabs+'<div class="visuals">'+art+videos+'</div>':'';
}
const enlarge=title=>'<button type="button" class="enlarge" hidden aria-haspopup="dialog">Enlarge<span class="sr"> '+e(title)+'</span> +</button>';
const screenViewer=viewport=>`<dialog class="screen-viewer" aria-label="Enlarged screenshot" aria-describedby="screen-status">
   <form method="dialog">
     <button type="button" data-step="-1">Previous</button>
     <button type="button" data-step="1">Next</button>
     <button type="button" data-zoom>Zoom in</button>
     <button type="submit" autofocus>Close</button>
   </form>
   <p role="status" id="screen-status"></p>
   ${viewport}
 </dialog>`;
function screenFigure(screen,size){
 return '<figure>'+image(screen.image,screen.alt,size)+'<figcaption>'+e(screen.title)+enlarge(screen.title)+'</figcaption></figure>';
}
function screenshots(p){
 if(!p.screenGroups?.length)return '';
 const section=(title,copy,figures='')=>`<section class="screen-group">
   <h2>${e(title)}</h2><div class="screen-copy">${paragraphs(copy)}</div>
   ${figures}</section>`;
 const rows=p.screenGroups.map(group=>{
   const layout=group.screens.length===3?'phone':group.screens.some(s=>s.image===p.hero)?'comparison':'tablet';
   const screens=group.screens.map((screen,i)=>{
     const size=layout==='phone'?'(min-width:768px) min(29vw,25rem), min(92vw,26rem)':
       layout==='comparison'?`(min-width:768px) ${i?'min(36vw,31rem)':'min(54vw,47rem)'}, 92vw`:
       '(min-width:768px) min(45vw,39rem), 92vw';
     return screenFigure(screen,size);
   }).join('\n');
   const copy=group.section?p[group.section]+'\n'+group.description:group.description;
   return section(group.title,copy,`<div class="screens ${layout}">${screens}</div>`);
 });
 if(p.outcomes)rows.push(section(p.sectionTitles?.outcomes||'Outcomes',p.outcomes));
 return rows.join('\n')+screenViewer('<section class="screen-image" tabindex="0" aria-label="Screenshot"></section>');
}
function museumStudy(p,back,pager){
 const [challenge,strategy,access,newsletters,history]=p.screenGroups;
 const specimen=(screen,size)=>{
   const swatches=Object.entries(screen.palette).map(([role,hex])=>
     `<li><svg aria-hidden="true" width="100%" height="48"><rect width="100%" height="100%" fill="${e(hex)}"/></svg>${e(role)}<span>${e(hex)}</span></li>`);
   return `<div>${screenFigure(screen,size)}<ul class="museum-palette" aria-label="${e(screen.title)} colors">${swatches.join('')}</ul></div>`;
 };
 const row=(group,layout='tablet')=>{
   const size=layout==='phone'?'(min-width:768px) min(27vw,19rem), min(85vw,19rem)':
     layout==='specimen'?'(min-width:768px) min(45vw,32rem), min(92vw,32rem)':'(min-width:768px) min(45vw,39rem), 92vw';
   const screens=group.screens.map((s,i)=>{
     if(s.palette)return specimen(s,size);
     if(layout==='reader')return screenFigure(s,`(min-width:768px) ${i===2?'min(26vw,22rem)':'min(32vw,28rem)'}, 92vw`);
     return screenFigure(s,size);
   });
   return `<div class="screens ${layout}">${screens.join('\n')}</div>`;
 };
 const chapter=(n,group,visuals,more='')=>`<section class="screen-group">
    <h2><span class="folio">0${n}</span>${e(group.title)}</h2>
    <div class="screen-copy">${paragraphs(group.description)}${more}</div>
    ${visuals}
  </section>`;
 return template('museum',{
   back,pager,title:e(p.title),discipline:e(discipline(p)),year:e(p.year),
   introduction:e(p.introduction),live:link('Visit museum website',p.live),
   hero:image(p.hero,p.alt,'min(92vw,80rem)',true,'hero'),zoom:enlarge('Redesigned desktop homepage'),
   problem:e(p.problem),approach:e(p.approach),facts:facts({...p,year:null}),
   challenge:chapter(2,challenge,row(challenge)),
   strategy:chapter(3,strategy,row(strategy,'specimen')),
   access:chapter(4,access,row(access,'phone'),paragraphs(p.solution)),
   newsletters:chapter(5,newsletters,
     row(newsletters,'reader')+`<div class="museum-history"><h3>${e(history.title)}</h3><p>${e(history.description)}</p></div>`+row(history),
     `<div class="actions">${link('Try the newsletter reader',new URL('newsletter.html',p.live).href)}</div>`),
   results:p.metrics.map(m=>`<div><dt>${e(m.label)}</dt><dd>${e(m.value)}</dd></div>`).join('\n'),
   viewer:screenViewer(`<section class="screen-image" tabindex="0" aria-label="${e(p.title)} screenshot"></section>`)
 });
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
 const back='<a class="back" href="/work.html" data-back>'+arrow+'Back to Work</a>';
 const pager='<nav class="pager" aria-label="Project navigation">'+(i>=0&&items.length>1?to(-1,arrow+'Previous project')+back+to(1,'Next project'+arrow):back)+'</nav>';
 if(p.slug==='historical-glass-museum')return museumStudy(p,back,pager);
 const actions=link('Read Full Case Study',p.study)+link('View Figma Prototype',p.prototype)+link('View Publication',p.publication);
 const fields=discipline(p).toLowerCase().split(' / ');
 const tags=p.tags.filter(tag=>!fields.includes(tag.toLowerCase()));
 const compact=p.hero==='hair-homepage-dark';
 const hero=image(p.hero,p.alt,compact?'(min-width:768px) min(69vw,54rem), 92vw':'min(92vw,72rem)',true,compact?'hero compact':'hero');
 const zoom=p.screenGroups?.length?enlarge('Desktop homepage'):!study?'<button type="button" class="enlarge" hidden aria-haspopup="dialog">Enlarge artwork +</button>':'';
 return template(study?'case-study':'art-direction',{
   back,hero:'<figure class="cover">'+hero+(p.motion?'<div class="cover-controls">'+zoom+motionButton(p.motion)+'</div>':zoom)+(p.watermark?'<span class="mark">Copyright Joseph Huckabee</span>':'')+'</figure>',
   heading:`<header class="title">
     <p class="eyebrow">${e(discipline(p))} · By Joseph Huckabee</p>
     <h1>${e(p.title)}</h1>
     <div class="byline"><p>${tags.map(e).join(' / ')}</p>${link('View live site',p.live)}</div>
   </header>`,
   story:study?`<p class="lead">${e(p.introduction||p.description)}</p>`+narrative(p):`<p class="lead">${e(p.description)}</p><h2>Concept</h2><p>${e(p.concept)}</p>`,
   facts:facts({...p,year:p.caseYear||p.year}),metrics:metrics(p),gallery:gallery(p)+screenshots(p),links:actions?'<div class="actions resources">'+actions+'</div>':'',
   pager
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
  doc.mainEntity={'@type':'CreativeWork',name:p.title,description:p.description,creator:{'@id':person['@id']},image:photo,url,genre:p.tags, workExample:p.live?{'@type':'WebSite',url:external(p.live)}:undefined,datePublished:p.published,dateModified:p.updated};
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
 else main=template(id==='index'?'home':id,{portrait:id==='about'?portrait():'',resume:process.env.SHOW_RESUME==='true'?'<a href="/resume.html">View résumé</a>':'',entries:id==='work'?entries(items):'',arrow,empty:items.length?'hidden':''});
 const script=p?(p.type==='study'&&!p.screenGroups?.length?null:'art'):['work','contact'].includes(id)?id:null;
 return template('project-page',{nav,meta,main,kind:p?'detail '+p.type:id,scripts:script?'<script defer src="/'+script+'.js"></script>':'',year:new Date().getFullYear()});
}
module.exports={page,pathFor,pageURL};
