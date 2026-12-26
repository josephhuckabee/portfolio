'use strict';
const root=document.documentElement;
const toggle=document.querySelector('.theme');
const system=matchMedia('(prefers-color-scheme: dark)');
let theme;
try { theme=localStorage.getItem('theme') } catch {}
function applyTheme(){
  const dark=theme?theme==='dark':system.matches;
  root.dataset.theme=dark?'dark':'light';
  toggle.title=dark?'Switch to light mode':'Switch to dark mode';
  toggle.setAttribute('aria-label',toggle.title);
}
applyTheme();
toggle.hidden=false;
toggle.addEventListener('click',()=>{
  theme=root.dataset.theme==='dark'?'light':'dark';
  applyTheme();
  try {localStorage.setItem('theme',theme)} catch {}
});
system.addEventListener('change',applyTheme);
document.querySelector('#year').textContent=new Date().getFullYear();

const small=matchMedia('(max-width: 47.99rem)');
const menuButton=document.querySelector('.menu');
const navigation=document.querySelector('#navigation');
function menu(open){
  menuButton.hidden=!small.matches;
  menuButton.setAttribute('aria-expanded',String(open));
  navigation.hidden=small.matches&&!open;
}
menu(false);
small.addEventListener('change',()=>menu(false));
menuButton.addEventListener('click',()=>menu(navigation.hidden));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&small.matches&&!navigation.hidden){
    menu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin',event=>{
  if(small.matches&&!navigation.hidden&&!menuButton.parentElement.contains(event.target))menu(false);
});
document.addEventListener('click',event=>{
  if(!menuButton.parentElement.contains(event.target))menu(false);
});
// A direct visit or homepage selection has no Work scroll position to restore.
if(document.querySelector('[data-back]')&&!document.referrer.startsWith(location.origin+'/work.html')&&
   !document.referrer.startsWith(location.origin+'/case-studies/')&&!document.referrer.startsWith(location.origin+'/art-direction/')){
  try {sessionStorage.removeItem('workPosition')} catch {}
}
const category=new URLSearchParams(location.search).get('category');
if(['art-direction','product-design'].includes(category)){
  for(const a of document.querySelectorAll('[data-sibling],[data-back]')){
    const neighbor=a.getAttribute('data-'+category);
    if(neighbor==='')a.hidden=true;
    if(neighbor)a.href=neighbor;
    if(neighbor||a.hasAttribute('data-back'))a.search='?category='+category;
  }
}
for(const a of document.querySelectorAll('[data-back]')){
  a.addEventListener('click',()=>{
    try {sessionStorage.setItem('returnWork','1')}catch{}
  });
}
for(const img of document.querySelectorAll('picture img')){
  function failed(){
    const pic=img.closest('picture');
    if(!pic)return;
    if(pic.querySelector('source')){
      pic.querySelectorAll('source').forEach(source=>source.remove());
      img.src=img.getAttribute('src');
    }else{
      const message=document.createElement('span');
      message.className='unavailable';
      message.textContent='Image unavailable. '+img.alt;
      pic.replaceChildren(message);
      pic.classList.remove('zoom');
      for(const control of pic.closest('figure')?.querySelectorAll('.enlarge,[data-motion]')||[])control.hidden=true;
    }
  }
  img.addEventListener('error',failed);
  if(img.complete&&!img.naturalWidth)failed();
}
