'use strict';
const filters=document.querySelector('.filters');
const buttons=Array.from(filters.querySelectorAll('button'));
const cards=document.querySelectorAll('#projects .project');
const counter=document.querySelector('#count');
const empty=document.querySelector('#empty');
const activeFilter=()=>buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.filter;
function selectCategory(){
 const requested=new URLSearchParams(location.search).get('category');
 const chosen=buttons.find(b=>b.dataset.filter===requested)||buttons[0];
 const key=chosen.dataset.filter;
 buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===chosen)));
 let total=0;
 for(const card of cards){
   card.hidden=key!=='all'&&!card.dataset.categories.split(' ').includes(key);
   card.search=key==='all'?'':'?category='+key;
   if(!card.hidden)total++;
 }
 counter.textContent=total+(total===1?' project':' projects');
 empty.hidden=total!==0;
}
filters.hidden=false;
for(const button of buttons)button.addEventListener('click',()=>{
 document.querySelector('#projects').classList.add('filters-active');
 const url=new URL(location.href);
 const key=button.dataset.filter;
 if(key==='all')url.searchParams.delete('category');
 else url.searchParams.set('category',key);
 url.hash='';
 if(url.href!==location.href)history.pushState(null,'',url);
 selectCategory();
});
selectCategory();
window.addEventListener('popstate',selectCategory);
document.querySelector('#projects').addEventListener('click',event=>{
 const item=event.target.closest('.project');
 if(!item)return;
 try{sessionStorage.setItem('workPosition',JSON.stringify({key:activeFilter(),id:item.id,y:scrollY,w:innerWidth}))}catch{}
});
window.addEventListener('pageshow',()=>{
 selectCategory();
 try{
   const back=sessionStorage.getItem('returnWork');
   sessionStorage.removeItem('returnWork');
   if(!back)return;
   const last=JSON.parse(sessionStorage.getItem('workPosition'));
   if(last?.key!==activeFilter())return;
   const item=document.getElementById(last.id);
   if(!item||item.hidden)return;
   item.focus({preventScroll:true});
   if(last.w===innerWidth)window.scrollTo(0,last.y);
   else item.scrollIntoView({block:'center'});
 }catch{}
});

// Move the reflection only. Touch and reduced-motion users get the static rim.
const reflect = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const card of cards) {
  let frame;
  card.addEventListener('pointermove', event => {
    if (!reflect.matches || event.pointerType === 'touch') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--light-x', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--light-y', (event.clientY - rect.top) + 'px');
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    card.style.removeProperty('--light-x');
    card.style.removeProperty('--light-y');
  });
}
