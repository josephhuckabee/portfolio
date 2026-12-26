'use strict';
// Optional DOM simulation. Native screen readers still require a manual check.
const {JSDOM}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {window}=new JSDOM(fs.readFileSync('_site/contact.html','utf8'),{
 runScripts:'outside-only',url:'http://localhost:3000/contact.html'
});
for(const name of ['window','document','MutationObserver','Element','HTMLElement','Node','NodeFilter',
 'getComputedStyle','HTMLInputElement','HTMLTextAreaElement','HTMLSelectElement','HTMLLabelElement',
 'HTMLButtonElement','HTMLAnchorElement','HTMLImageElement','HTMLFieldSetElement','HTMLFormElement',
 'HTMLSlotElement','Document','ShadowRoot','CSS'])global[name]=window[name];
const {virtual}=require('@guidepup/virtual-screen-reader');
window.eval(fs.readFileSync('_site/contact.js','utf8'));
document.querySelector('[type=submit]').click();
(async()=>{
 await virtual.start({container:document.querySelector('#contact')});
 try{
   for(let i=0;i<80&&!(await virtual.lastSpokenPhrase()).startsWith('end of form');i++)await virtual.next();
   const phrases=await virtual.spokenPhraseLog();
   for(const label of ['Name','Email','Subject','Message']){
     const hint={Subject:' 2–150 characters',Message:' 8–3,000 characters'}[label]||'';
     assert(phrases.includes('textbox, '+label+', Enter your '+label.toLowerCase()+'.'+hint+', invalid, required'));
   }
   assert(!phrases.join(' ').includes('Leave this blank'));
   assert(phrases.some(text=>text.startsWith('button, Send message →')));
   assert(phrases.includes('status')&&phrases.includes('Please correct the highlighted fields.'));
   console.log('Virtual screen reader announced field labels, errors, required state, controls and status. Honeypot skipped.');
 }finally{await virtual.stop()}
})();
