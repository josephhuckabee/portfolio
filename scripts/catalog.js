'use strict';
const fs = require('node:fs');
const sizes = require('../display/sizes.json');
const origin = require('./site-origin');
const labels = {'product-design':'Product Design','art-direction':'Art Direction'};
const requireValue = (condition, issue) => {if (!condition) throw new Error(issue)};
const slug = s => typeof s === 'string' && /^[a-z\d]+(-[a-z\d]+)*$/.test(s);
const filled = s => typeof s === 'string' && s.trim().length > 0;
function external(s) {
  const u = new URL(s);
  requireValue(u.protocol==='https:' && !u.username && !u.password &&
    !/(^|\.)(localhost|example\.(org|net|com)|invalid)$/.test(u.hostname) &&
    !/\/(edit|download)(\/|$)|\.(zip|psd|fig|sketch|docx?|pptx?)$|[?&](download|dl)=1/i.test(u.pathname+u.search),
    'Use a verified HTTPS viewing URL');
  return u.href;
}
function validate(all){
  const ids=new Set(), slugs=new Set();
  for(const p of all){
    requireValue(slug(p.slug)&&slug(p.id)&&!ids.has(p.id)&&!slugs.has(p.slug),'Missing or duplicate project ID or slug');
    ids.add(p.id);slugs.add(p.slug);
    requireValue(['public','draft','protected','unlisted'].includes(p.visibility)&&['published','draft'].includes(p.status),'Unknown publication settings');
    if(!deployable(p))continue;
    const check=(ok,msg)=>requireValue(ok,p.slug+' — '+msg);
    check(['study','gallery','editorial'].includes(p.type)&&Number.isFinite(p.order)&&typeof p.featured==='boolean','Check type, order and featured flag');
    check(!p.tier||['flagship','selected','archive'].includes(p.tier),'Unknown editorial tier');
    check(!p.discipline||filled(p.discipline),'Invalid discipline');
    check([p.title,p.description,p.role,p.alt,p.hero,p.thumbnail].every(filled),'Missing required project information');
    check(Array.isArray(p.categories)&&p.categories.length&&p.categories.every(c=>Object.hasOwn(labels,c))&&
      p.categories.includes(p.type==='study'?'product-design':'art-direction'),'Check categories');
    check(p.tags?.length&&p.tags.every(filled),'Missing disciplines');
    check(!/\b(?:placeholder|lorem ipsum|tbd|todo|coming soon|insert here|your_file_id)\b/i.test(JSON.stringify(p)),'Unfinished project data');
    check(!p.year||/^\d{4}(?:–\d{4})?$/.test(p.year),'Invalid year');
    for(const date of [p.published,p.updated].filter(Boolean))check(new Date(date).toISOString().slice(0,10)===date,'Expected ISO date');
    if(p.thumbnail!==p.hero)check(filled(p.thumbAlt),'Missing thumbnail alt text');
    if(p.social&&p.social!==p.hero)check(filled(p.socialAlt),'Missing social alt text');
    if(p.type==='study') check([p.problem,p.approach,p.solution].every(filled),'Incomplete product overview');
    else check(filled(p.concept),'Missing concept');
    if(p.motion)check(p.type!=='study'&&/^[a-z0-9-]+\.gif$/.test(p.motion),'Expected optimized animated artwork');
    if(p.type==='gallery') check(p.pieces?.length && p.pieces.every(q=>q.image&&q.title),'Missing gallery piece');
    for(const id of [p.hero,p.thumbnail,p.social||p.hero])check(slug(id)&&sizes[id],'Missing cover or social asset');
    check(!p.position||['top','center','bottom','left','right'].includes(p.position),'Invalid thumbnail position');
    for(const link of [p.live,p.prototype,p.study,p.publication].filter(Boolean))external(link);
    for(const group of p.screenGroups||[]){
      check(p.type==='study'&&filled(group.title)&&filled(group.description)&&Array.isArray(group.screens)&&
        [2,3].includes(group.screens.length),'Invalid screenshot group');
      for(const screen of group.screens){
        check(slug(screen.image)&&sizes[screen.image]&&filled(screen.title)&&filled(screen.alt),'Invalid screenshot');
      }
    }
    for(const q of [...p.gallery||[],...p.pieces||[]]){
      check(q.image||filled(q.caption),'Empty image or caption');
      if(q.image)check(slug(q.image)&&sizes[q.image]&&filled(q.alt),'Missing image or alt text');
      if(q.motion)check(q.image&&/^[a-z0-9-]+\.gif$/.test(q.motion),'Expected an optimized GIF');
      check(!q.layout||['portrait','landscape','square','full','spread','diptych','sequence'].includes(q.layout),'Invalid layout');
    }
    for(const v of p.videos||[])check(/^[a-z0-9-]+\.mp4$/.test(v.file)&&/^[a-z0-9-]+\.vtt$/.test(v.captions)&&filled(v.transcript)&&filled(v.title),'Supply video captions and descriptive transcript');
    const maxMetrics=p.slug==='historical-glass-museum'?7:4;
    check((p.metrics||[]).length<=maxMetrics,'Maximum '+maxMetrics+' metrics');
    for(const m of p.metrics||[])check(m.verified===true&&[m.label,m.value,m.source,m.method,m.period].every(filled)&&['Research scope','Measured outcome','Qualitative finding'].includes(m.kind),'Missing verified measurement evidence');
  }
}
// Archive entries stay together after the main exhibition, even after reordering.
function compareWork(a,b){
 const group=p=>p.tier==='archive'?2:p.featured?0:1;
 return group(a)-group(b)||a.order-b.order;
}
function deployable(p){return p.status==='published'&&['public','unlisted'].includes(p.visibility)}
function asset(file){
  requireValue(/^[a-z\d-]+\.(avif|webp|jpg|png|gif|vtt|mp4)$/.test(file)&&fs.lstatSync('display/'+file).isFile(),'Missing or invalid display asset '+file);
  return '/display/'+file;
}
module.exports={origin,labels,sizes,asset,external,validate,deployable,compareWork};
