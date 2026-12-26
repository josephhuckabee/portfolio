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
 let opener;
 const status=viewer.querySelector('[role=status]');
 viewer.addEventListener('close',()=>{
   viewer.querySelector('img')?.remove();
   status.textContent='';
   opener?.focus();
 });
 for(const btn of document.querySelectorAll('.enlarge')){
   btn.hidden=false;
   const pic=btn.closest('figure').querySelector('picture');
   pic.classList.add('zoom');
   pic.addEventListener('click',()=>btn.click());
   btn.addEventListener('click',()=>{
     stopMotion();
     const img=pic.querySelector('img');
     if(!img)return;
     opener=btn;
     const large=new Image();
     large.alt=img.alt;
     large.onerror=()=>{
       if(!large.isConnected)return;
       large.remove();
       status.textContent='Enlarged image unavailable. '+img.alt;
     };
     viewer.append(large);
     large.src=img.src;
     viewer.showModal();
   });
 }
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
}
