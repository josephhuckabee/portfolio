'use strict';
const filters=document.querySelector('.filters');
const buttons=Array.from(filters.querySelectorAll('button'));
const entries=document.querySelectorAll('#projects .project');
const counter=document.querySelector('#count');
const empty=document.querySelector('#empty');
const activeFilter=()=>buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.filter;
function selectCategory(){
 const requested=new URLSearchParams(location.search).get('category');
 const chosen=buttons.find(b=>b.dataset.filter===requested)||buttons[0];
 const key=chosen.dataset.filter;
 buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===chosen)));
 let total=0;
 for(const entry of entries){
   entry.hidden=key!=='all'&&!entry.dataset.categories.split(' ').includes(key);
   entry.querySelector('.primary').search=key==='all'?'':'?category='+key;
   if(!entry.hidden)total++;
 }
 counter.textContent=total+(total===1?' project':' projects');
 empty.hidden=total!==0;
}
filters.hidden=false;
for(const button of buttons)button.addEventListener('click',()=>{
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
 const item=event.target.closest('.primary')?.closest('.project');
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
   item.querySelector('.primary').focus({preventScroll:true});
   if(last.w===innerWidth)window.scrollTo(0,last.y);
   else item.scrollIntoView({block:'center'});
 }catch{}
});
