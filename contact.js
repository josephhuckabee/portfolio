'use strict';
(()=>{
const form=document.getElementById('contact');
const submit=form.querySelector('[type=submit]');
const notice=document.getElementById('feedback');
const container=document.getElementById('challenge');
const inputs=[...form.querySelectorAll('[required]')];
const sendLabel=submit.textContent;
const unavailable='Verification is unavailable. Your message is still here. Please try again later.';
const expired='Verification expired. Your message is still here. Please retry.';
function error(input,problem){
 document.getElementById(input.id+'-error').textContent=problem;
 input.setAttribute('aria-invalid',String(Boolean(problem)));
}
function validateField(input){
 const value=input.value.trim();
 let problem='';
 if(!value)problem='Enter your '+input.name+'.';
 else if(input.name==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))problem='Enter an email address like name@example.com.';
 else if(value.length<input.minLength)problem='Use at least '+input.minLength+' characters.';
 else if(value.length>input.maxLength)problem='Use at most '+input.maxLength+' characters.';
 error(input,problem);
 return !problem;
}
inputs.forEach(input=>input.addEventListener('input',()=>{
 if(input.getAttribute('aria-invalid')==='true')validateField(input);
}));

async function request(intent,body){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),18000);
 try{
   const response=await fetch(form.action,{
     method:'POST',headers:{Accept:'application/json','X-Contact-Intent':intent},
     body,signal:controller.signal,redirect:'error',credentials:'omit'
   });
   // The edge may return an HTML rate limit response before the handler runs.
   if(response.status===429)return {ok:false,message:'Too many attempts. Please wait ten minutes before trying again.'};
   const data=await response.json();
   if(!response.ok&&data.ok!==false)throw Error();
   return data;
 }finally{clearTimeout(timeout)}
}
function loadScript(){
 if(window.turnstile?.render)return Promise.resolve();
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const timeout=setTimeout(fail,15000);
   function fail(){
     clearTimeout(timeout);
     script.remove();
     reject(Error());
   }
   script.onload=()=>{
     if(!window.turnstile?.render)return fail();
     clearTimeout(timeout);
     resolve();
   };
   script.onerror=fail;
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   document.head.append(script);
 });
}

// Render only for this submission. A blocked iframe may never invoke a callback.
async function verification(start){
 const readyAt=Date.now()+2000;
 await loadScript();
 let widget,timeout,delay,active=true;
 try{
   const token=await new Promise((resolve,reject)=>{
     const fail=()=>{reject(Error());return true};
     const expire=()=>reject(Error('expired'));
     timeout=setTimeout(fail,25000);
     widget=window.turnstile.render(container,{
       sitekey:start.siteKey,cData:start.ticket,action:'contact',appearance:'interaction-only',
       size:container.clientWidth<300?'compact':'flexible','response-field':false,
       retry:'never','refresh-expired':'never','refresh-timeout':'never',
       'before-interactive-callback':()=>{
         if(!active)return;
         clearTimeout(timeout);
         timeout=setTimeout(expire,240000);
         notice.textContent='Complete the verification to send your message.';
         container.querySelector('iframe')?.focus();
       },
       callback:value=>{
         if(!active)return;
         // Keep expiration callbacks active while waiting for the minimum ticket age.
         delay=setTimeout(()=>resolve(value),Math.max(0,readyAt-Date.now()));
       },
       'error-callback':fail,'unsupported-callback':fail,
       'expired-callback':expire,'timeout-callback':expire
     });
   });
   if(!token)throw Error();
   return token;
 }finally{
   active=false;
   clearTimeout(timeout);
   clearTimeout(delay);
   try{if(widget!=null)window.turnstile.remove(widget)}catch{}
   container.replaceChildren();
 }
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submit.disabled)return;
 notice.dataset.state='error';
 const invalid=inputs.filter(input=>!validateField(input));
 if(invalid.length){
   notice.textContent='Please correct the highlighted fields.';
   invalid[0].focus();
   return;
 }
 notice.dataset.state='pending';
 submit.disabled=true;
 submit.textContent='Verifying…';
 notice.textContent='Verifying your submission…';
 inputs.forEach(input=>input.readOnly=true);
 let focus=notice,sending=false,accepted=false;
 try{
   // No fields leave the browser until the verification returns a token.
   const start=await request('start',new URLSearchParams());
   if(!start.ok||!start.ticket||!start.siteKey){
     notice.textContent=start.message||unavailable;
     return;
   }
   const token=await verification(start);
   const body=new URLSearchParams(new FormData(form));
   body.set('ticket',start.ticket);
   body.set('cf-turnstile-response',token);
   sending=true;
   submit.textContent='Sending…';
   notice.textContent='Sending your message…';
   const data=await request('send',body);
   accepted=data.ok===true;
   if(accepted){
     form.reset();
     try{
       if(
         navigator.globalPrivacyControl !== true &&
         localStorage.getItem("portfolio-analytics-consent-v1")==="accepted"
       ){
         sessionStorage.setItem("portfolio-contact-success","1");
       }
     }catch(_){}
   }
   else if(data.errors){
     const invalid=inputs.filter(input=>data.errors[input.name]);
     for(const input of invalid)error(input,data.errors[input.name]);
     focus=invalid[0]||notice;
   }
   notice.textContent=data.message||(accepted?'Your message was accepted for delivery.':'Delivery could not be confirmed. Please try again.');
 }catch(err){
   notice.textContent=sending?'Delivery could not be confirmed. Your message is still here. Please try again.':
     err.message==='expired'?expired:unavailable;
 }finally{
   notice.dataset.state=accepted?'success':'error';
   inputs.forEach(input=>input.readOnly=false);
   submit.disabled=false;
   submit.textContent=accepted?sendLabel:'Retry sending';
   focus.focus();
 }
});
form.noValidate=true;
document.getElementById('contact-fallback').hidden=true;
submit.disabled=false;
})();
