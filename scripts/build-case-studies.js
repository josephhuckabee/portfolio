'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {origin,validate,deployable}=require('./catalog');
const {page,pageURL,pathFor}=require('./render');
const pages=require('./pages');
function build(){
 delete require.cache[require.resolve('../projects')];
 const all=require('../projects');
 validate(all);
 const accepted=all.filter(deployable).sort((a,b)=>a.order-b.order);
 const items=accepted.filter(p=>p.visibility==='public').sort((a,b)=>Number(b.featured)-Number(a.featured)||a.order-b.order);
 const files=new Map();
 const urls=[];
 const add=(route,html,indexable,date)=>{
   files.set(route==='/'?'index.html':route.slice(1),html.replace(/[ \t]+$/gm,''));
   if(indexable)urls.push('<url><loc>'+origin+route+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>');
 };
 for(const [id,info] of Object.entries(pages))add(pageURL(id),page(id,info,items),id!=='404');
 if(process.env.SHOW_RESUME==='true')add('/resume.html',page('resume',['Résumé | Joseph Huckabee','Joseph Huckabee’s design focus and education.'],items),false);
 for(const p of accepted){
   const info=[p.seoTitle||p.title+' | '+(p.type==='study'?'Product Design':'Art Direction')+' | Joseph Huckabee',p.metaDescription||p.description];
   add(pathFor(p),page('project',info,items,p),p.visibility==='public',p.updated);
 }
 for(const [file,html] of [...files]){
   for(const [,asset] of html.matchAll(/\/(display\/[a-z0-9-]+\.(?:png|avif|webp|jpg|vtt|mp4|gif))/g)){
     if(!fs.lstatSync(asset).isFile()||!fs.statSync(asset).size)throw Error('Invalid display file '+asset);
     if(!files.has(asset))files.set(asset,fs.readFileSync(asset));
   }
 }
 for(const file of ['main.js','work.js','art.js','contact.js','style.css','robots.txt'])
   files.set(file,fs.readFileSync(file));
 for(const redirect of require('../vercel.json').redirects){
   if(!redirect.source.endsWith('.html')||redirect.source.endsWith('index.html'))continue;
   const dest=redirect.destination;
   if(!/^\/(work\.html\?category=(product-design|art-direction)|privacy\.html|)$/.test(dest))throw Error('Unexpected redirect');
   files.set(redirect.source.slice(1),`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${dest}"><title>Page moved | Joseph Huckabee</title></head><body><main><a href="${dest}">Continue to Joseph Huckabee’s portfolio</a></main></body></html>`);
 }
 files.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n');
 // Start empty so a change of visibility also withdraws stale routes and assets.
 const stage=fs.mkdtempSync('.build-');
 for(const [file,data] of files){
   const dest=path.join(stage,file);
   fs.mkdirSync(path.dirname(dest),{recursive:true});
   fs.writeFileSync(dest,data);
 }
 if(fs.existsSync('_site')){
   fs.mkdirSync('.private/builds',{recursive:true});
   fs.renameSync('_site','.private/builds/'+stage);
 }
 fs.renameSync(stage,'_site');
 // Optional root copies of public pages for editors. Production uses _site only.
 if(process.argv.includes('--refresh')){
   const mirrors=[...Object.keys(pages).map(id=>id+'.html'),...items.map(p=>pathFor(p).slice(1))];
   for(const file of mirrors){
     fs.mkdirSync(path.dirname(file),{recursive:true});
     fs.copyFileSync('_site/'+file,file);
   }
 }
 console.log('Built '+items.length+' public projects and '+urls.length+' sitemap entries in _site');
}
module.exports=build;
if(require.main===module)build();
