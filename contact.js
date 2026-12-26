'use strict';
const form=document.getElementById('contact');
const submit=form.querySelector('[type=submit]');
const notice=document.getElementById('feedback');
const verify=document.getElementById('verify');
const container=document.getElementById('widget');
const inputs=[...form.querySelectorAll('[required]')];
const unavailable='Verification unavailable. Try loading it again or use LinkedIn.';
const expired='Verification expired. Please verify again before sending.';
let ticket='',token='',widget,readyAt=0,generation=0;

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
 const response=await fetch(form.action,{
   method:'POST',headers:{Accept:'application/json','X-Contact-Intent':intent},
   body,signal:AbortSignal.timeout(18000),redirect:'error',credentials:'omit'
 });
 return response.json();
}
function loadScript(){
 if(window.turnstile)return Promise.resolve();
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const timeout=setTimeout(fail,15000);
   function fail(){
     clearTimeout(timeout);
     script.remove();
     reject(Error());
   }
   script.onload=()=>{clearTimeout(timeout);resolve()};
   script.onerror=fail;
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   document.head.append(script);
 });
}
function resetVerification(){
 generation++;
 token=ticket='';
 if(widget!=null)window.turnstile.remove(widget);
 widget=undefined;
 container.replaceChildren();
 verify.hidden=false;
 verify.disabled=false;
}
verify.addEventListener('click',async()=>{
 verify.disabled=true;
 const current=++generation;
 notice.textContent='Loading verification…';
 const retry=message=>{
   if(current!==generation)return;
   resetVerification();
   notice.textContent=message;
   verify.textContent='Retry verification';
   verify.focus();
 };
 try{
   // No form fields are sent when obtaining a short-lived verification ticket.
   const start=await request('start',new URLSearchParams());
   if(!start.ok||!start.ticket||!start.siteKey)return retry(start.message||unavailable);
   ticket=start.ticket;
   readyAt=Date.now()+2000;
   await loadScript();
   verify.hidden=true;
   notice.textContent='Complete the verification before sending.';
   widget=window.turnstile.render(container,{
     sitekey:start.siteKey,cData:ticket,action:'contact',size:container.clientWidth<300?'compact':'flexible',
     'response-field':false,retry:'never','refresh-expired':'never','refresh-timeout':'never',
     callback:value=>{
       if(current!==generation)return;
       token=value;
       notice.textContent='Verification complete. Send your message when ready.';
     },
     'error-callback':()=>{retry(unavailable);return true},
     'unsupported-callback':()=>retry(unavailable),
     'expired-callback':()=>retry(expired),'timeout-callback':()=>retry(expired)
   });
 }catch{retry(unavailable)}
});
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submit.disabled)return;
 const invalid=inputs.filter(input=>!validateField(input));
 if(invalid.length){
   notice.textContent='Please correct the highlighted fields.';
   invalid[0].focus();
   return;
 }
 if(!token){
   notice.textContent='Please complete Cloudflare verification before sending.';
   if(verify.hidden||verify.disabled)notice.focus();
   else verify.focus();
   return;
 }
 submit.disabled=true;
 const body=new URLSearchParams(new FormData(form));
 body.set('ticket',ticket);
 body.set('cf-turnstile-response',token);
 resetVerification();
 verify.disabled=true;
 notice.textContent='Sending your message…';
 form.setAttribute('aria-busy','true');
 inputs.forEach(input=>input.readOnly=true);
 let focus=notice;
 try{
   if(Date.now()<readyAt)await new Promise(resolve=>setTimeout(resolve,readyAt-Date.now()));
   const data=await request('send',body);
   if(data.ok===true)form.reset();
   else if(data.errors){
     const invalid=inputs.filter(input=>data.errors[input.name]);
     for(const input of invalid)error(input,data.errors[input.name]);
     focus=invalid[0]||notice;
   }
   notice.textContent=data.message||'Delivery could not be confirmed. Please try again.';
 }catch{
   notice.textContent='Delivery could not be confirmed. Your message is still here. Try again or use LinkedIn.';
 }finally{
   inputs.forEach(input=>input.readOnly=false);
   verify.disabled=submit.disabled=false;
   verify.textContent='Load Cloudflare verification';
   form.removeAttribute('aria-busy');
   focus.focus();
 }
});
form.noValidate=true;
verify.disabled=submit.disabled=false;
document.getElementById('contact-fallback').hidden=true;
form.hidden=false;
