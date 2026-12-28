'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const projects=require('../projects'),{validate,deployable,compareWork}=require('../scripts/catalog'),{page,pathFor}=require('../scripts/render');
const origin=require('../scripts/site-origin');
assert.equal(origin,'https://www.josephhuckabee.com');
const read=file=>fs.readFileSync('_site/'+file,'utf8');
assert(read('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'));
const sitemap=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const canonicals=[];
const files=fs.readdirSync('_site',{recursive:true});
const titles=new Set(),descs=new Set();
for(const file of files){
 assert(!/(\.map|\.md|\.json|\.env|\.git|_includes|internal|projects\.js|content\/|assets\/|2027_HEADSHOT|\.private)/i.test(file),file);
 if(/\.(?:html|js|xml|txt|css)$/.test(file))
   assert(!/mailto:|@josephhuckabee[.]com|linkedin[.]com|github[.]com\/josephhuckabee/i.test(read(file)),file);
 if(!file.endsWith('.html'))continue;
 const src=read(file);
 assert(!/[\p{Extended_Pictographic}\uFE0F\u2190\u2192]/u.test(src),file+' contains a pictograph or arrow character');
 assert(!/cloudflare|turnstile/i.test(src),file+' exposes spam provider in the copy');
 if(src.includes('http-equiv="refresh"'))continue;
 const title=src.match(/<title>(.*?)<\/title>/)[1],desc=src.match(/name="description" content="(.*?)"/)[1];
 assert(title&&desc&&!titles.has(title)&&!descs.has(desc));
 titles.add(title);descs.add(desc);
 if(!src.includes('name="robots" content="noindex')){
   const doc=JSON.parse(src.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
   const url=origin+(file==='index.html'?'/':'/'+file);
   assert.equal(doc['@graph'][2].url,url);
   const entity=doc['@graph'][2].mainEntity;
   if(entity?.['@type']==='CreativeWork'){
     const project=projects.find(p=>pathFor(p)==='/'+file);
     assert.equal(entity.name,project.title,file);
     assert.equal(entity.description,project.description,file);
     assert.equal(doc['@graph'][2].description,project.metaDescription||project.description,file);
     assert(src.includes('property="og:description" content="'+desc+'"'),file);
     assert(src.includes('name="twitter:description" content="'+desc+'"'),file);
   }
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
const publicWork=projects.filter(p=>deployable(p)&&p.visibility==='public')
 .sort(compareWork);
const work=read('work.html');
assert.deepEqual([...work.matchAll(/<article class="project" id="([^"]+)"/g)].map(m=>m[1]),publicWork.map(p=>p.slug));
assert.deepEqual([...work.matchAll(/class="folio" aria-hidden="true">(\d+)</g)].map(m=>Number(m[1])),publicWork.map((p,i)=>i+1));
assert.equal(work.match(/id="archive-title"/g)?.length,1);
assert(!read('index.html').includes('class="project"'));
assert(!publicWork.some(project=>read('index.html').includes(pathFor(project))));
assert(!read('index.html').includes('id="archive-title"'));
for(const category of ['product-design','art-direction']){
 const group=publicWork.filter(p=>p.categories.includes(category));
 group.forEach((p,i)=>{
   const html=read(pathFor(p).slice(1));
   const targets=[...html.matchAll(new RegExp('data-'+category+'="([^"]*)"','g'))].map(m=>m[1]);
   const expected=group.length===1?['','']:[-1,1].map(step=>pathFor(group[(i+step+group.length)%group.length]));
   assert.deepEqual(targets,expected,p.slug);
 });
}
const museum=read('case-studies/historical-glass-museum.html');
const live='href="https://historicalglassmuseum.com/"';
const listing=work.split('id="historical-glass-museum"')[1].split('</article>')[0];
assert(museum.includes(live)&&listing.includes(live));
assert(museum.includes('first built in the late 1990s')&&listing.includes('first built in the late 1990s'));
assert(museum.includes('working on online membership')&&museum.includes('mail the printed form and a check'));
assert(!/github\.io|launch (is )?pending|seniors/i.test(museum));
assert.deepEqual([...museum.matchAll(/<h2><span class="folio">(\d+)<\/span>/g)].map(m=>m[1]),
  ['01','02','03','04','05','06','07','08','09','10']);
const workflow=museum.split('<ol aria-label="Publishing workflow">')[1].split('</ol>')[0];
assert.deepEqual([...workflow.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1]),
  ['Local development','GitHub version control','GitHub Actions','Secure SSH deployment',
   'InMotion production hosting','Automated production verification']);
for(const fact of ['Local SEO and AI search','First Contentful Paint','12 pages discovered','Both services remain off','board approval']){
 assert(museum.includes(fact),fact);
}
assert(!/14 seconds|Deployment safeguards|Ongoing review plan|How the structured data/i.test(museum));
assert(!/\bAI\b|Codex/i.test(museum.split('id="publishing"')[1].split('</section>')[0]));
assert(museum.includes('<figcaption>Before · Original homepage'));
assert(museum.includes('<figcaption>After · Redesigned homepage'));
const reader=museum.split('<div class="screens reader">')[1].split('</div>')[0];
assert.deepEqual([...reader.matchAll(/<figcaption>([^<]+)/g)].map(m=>m[1]),
  ['Original newsletter page','September 2025','November 2025']);
assert(reader.includes('museum-news-september-1360.webp')&&reader.includes('museum-news-november-1360.webp'));
const mobile=museum.split('<div class="screens phone">')[1].split('</div>')[0];
assert.deepEqual([...mobile.matchAll(/<figcaption>([^<]+)/g)].map(m=>m[1]),
  ['Mobile homepage','Expanded mobile menu','Printable application']);
assert(museum.includes('href="https://historicalglassmuseum.com/newsletter.html"'));
assert(museum.includes('local automated tests')&&museum.includes('manual accessibility verification'));
for(const score of ['168/168','1.05 s','55/55','38.8%']){
 assert(museum.includes('<dd>'+score+'</dd>'),score);
}
for(const score of ['168/168','38.8%'])assert(listing.includes('<strong>'+score+'</strong>'));
assert(!/newsletter/i.test(listing));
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
for(const change of [{tier:'other'},{visibility:'unknown'},{live:'http://example.org'},{alt:''},{title:'TBD'},{hero:'unknown'},{metrics:[{verified:false}]}])
 assert.throws(()=>validate([{...projects[0],...change}]));
assert.throws(()=>validate([...projects,projects[0]]));
const mixed={...projects[0],categories:['product-design','art-direction']};
validate([mixed]);assert.equal(page('work',['Work','All'],[mixed]).match(/class="project"/g).length,1);
console.log('Static paths, metadata, visibility and validation checks passed');
require('./contact.cjs');
