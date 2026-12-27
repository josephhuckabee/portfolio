'use strict';
const viewer=document.querySelector('dialog');
const logoButtons=Array.from(document.querySelectorAll('.chooser button'));
function stopMotion(){
 for(const animation of document.querySelectorAll('.animation')){
   animation.previousElementSibling.hidden=false;
   animation.closest('figure').querySelector('[data-motion]').textContent='Play animation';
   animation.remove();
 }
}
for(const btn of document.querySelectorAll('[data-motion]')){
 btn.hidden=false;
 btn.addEventListener('click',()=>{
   const still=btn.closest('figure').querySelector('picture');
   const wasPlaying=still.hidden;
   stopMotion();
   if(wasPlaying||!still.querySelector('img'))return;
   const animation=new Image();
   animation.className='animation';
   animation.alt=still.querySelector('img').alt;
   animation.onerror=stopMotion;
   animation.src=btn.dataset.motion;
   still.hidden=true;
   still.after(animation);
   btn.textContent='Stop animation';
 });
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stopMotion);
function choose(active){
 stopMotion();
 for(const b of logoButtons){
   b.setAttribute('aria-pressed',String(active===b));
   document.getElementById(b.getAttribute('aria-controls')).hidden=b!==active;
 }
}
if(logoButtons.length){
 logoButtons[0].parentElement.hidden=false;
 choose(logoButtons[0]);
 logoButtons.forEach((b,i)=>{
   b.addEventListener('click',()=>choose(b));
   b.addEventListener('keydown',ev=>{
     const n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:logoButtons.length-1}[ev.key];
     if(n===undefined)return;
     ev.preventDefault();
     const next=logoButtons[(n+logoButtons.length)%logoButtons.length];
     next.focus();
     choose(next);
   });
 });
}
if(typeof viewer?.showModal==='function'){
 let opener,current;
 const status=viewer.querySelector('[role=status]');
 const viewport=viewer.querySelector('.screen-image');
 const zoom=viewer.querySelector('[data-zoom]');
 const buttons=Array.from(document.querySelectorAll('.enlarge'));
 function setZoom(active){
   viewport.classList.toggle('actual-size',active);
   zoom.textContent=active?'Fit to screen':'Zoom in';
   viewport.scrollTo(0,0);
 }
 function show(btn){
   const img=btn.closest('figure').querySelector('picture img');
   if(!img)return;
   current=btn;
   viewer.querySelector('img')?.remove();
   if(viewport){
     setZoom(false);
     status.textContent=btn.querySelector('.sr').textContent.trim()+' · '+(buttons.indexOf(btn)+1)+' of '+buttons.length;
   }
   const large=new Image();
   large.alt=img.alt;
   large.onerror=()=>{
     if(!large.isConnected)return;
     large.remove();
     status.textContent='Enlarged image unavailable. '+img.alt;
   };
   (viewport||viewer).append(large);
   large.src=img.src;
 }
 if(viewport){
   function step(direction){
     const available=buttons.filter(btn=>!btn.hidden);
     if(available.length)show(available[(available.indexOf(current)+direction+available.length)%available.length]);
   }
   for(const btn of viewer.querySelectorAll('[data-step]')){
     btn.addEventListener('click',()=>step(Number(btn.dataset.step)));
   }
   viewer.addEventListener('keydown',event=>{
     if(event.target===viewport&&viewport.scrollWidth>viewport.clientWidth)return;
     if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
       event.preventDefault();
       step(event.key==='ArrowLeft'?-1:1);
     }
   });
   zoom.addEventListener('click',()=>setZoom(!viewport.classList.contains('actual-size')));
 }
 viewer.addEventListener('close',()=>{
   viewer.querySelector('img')?.remove();
   status.textContent='';
   opener?.focus();
 });
 for(const btn of buttons){
   btn.hidden=false;
   const pic=btn.closest('figure').querySelector('picture');
   pic.classList.add('zoom');
   pic.addEventListener('click',()=>btn.click());
   btn.addEventListener('click',()=>{
     stopMotion();
     if(!pic.querySelector('img'))return;
     opener=btn;
     show(btn);
     viewer.showModal();
   });
 }
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
}
