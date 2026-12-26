'use strict';
const form=document.getElementById('contact');
const submit=form.querySelector('[type=submit]');
const notice=document.querySelector('#feedback');
const challenge=document.querySelector('#challenge');
const inputs=[...form.querySelectorAll('[required]')];
function validateField(input){
 const problem=!input.value.trim()?'Enter your '+input.name+'.':input.validity.typeMismatch?'Enter an email address like name@example.com.':!input.validity.valid?'Check this field.':'';
 document.getElementById(input.id+'-error').textContent=problem;
 input.setAttribute('aria-invalid',String(Boolean(problem)));
 return !problem;
}
inputs.forEach(input=>input.addEventListener('input',()=>{
 if(input.getAttribute('aria-invalid')==='true')validateField(input);
}));
let sitekey=challenge.dataset.sitekey;
let widget;
let token='';
function offerVerification(){
 token='';
 if(widget!=null)window.turnstile.remove(widget);
 widget=undefined;
 challenge.replaceChildren();
 if(!sitekey)return;
 const info=document.createElement('p');
 info.textContent='To send this message, verify with Cloudflare Turnstile. Loading it shares browser and network information with Cloudflare.';
 const button=document.createElement('button');
 button.type='button';
 button.textContent='Load Cloudflare verification';
 button.addEventListener('click',()=>{
   button.disabled=true;
   notice.textContent='Loading verification…';
   const retry=message=>{
     if(!challenge.contains(button))return;
     offerVerification();
     notice.textContent=message;
   };
   const failure=()=>{
     retry('Verification unavailable. Try loading it again or use LinkedIn.');
     return true;
   };
   const expired=()=>retry('Verification expired. Please verify again before sending.');
   const show=()=>{
     button.hidden=true;
     const container=document.createElement('div');
     challenge.append(container);
     notice.textContent='Complete the verification before sending.';
     try{
       widget=window.turnstile.render(container,{
         sitekey,action:'contact',size:challenge.clientWidth<300?'compact':'flexible',
         'response-field':false,retry:'never','refresh-expired':'never','refresh-timeout':'never',
         callback:value=>{
           if(!challenge.contains(container))return;
           token=value;
           notice.textContent='Verification complete. Send your message when ready.';
         },
         'error-callback':failure,'unsupported-callback':failure,
         'expired-callback':expired,'timeout-callback':expired
       });
     }catch{failure()}
   };
   if(window.turnstile)return show();
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   const timeout=setTimeout(()=>{
     script.onload=script.onerror=null;
     script.remove();
     failure();
   },15000);
   script.onload=()=>{clearTimeout(timeout);show()};
   script.onerror=()=>{clearTimeout(timeout);script.remove();failure()};
   document.head.append(script);
 });
 challenge.append(info,button);
}
offerVerification();
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submit.disabled)return;
 const invalid=inputs.filter(input=>!validateField(input));
 if(invalid.length){
   notice.textContent='Please correct the highlighted fields.';
   invalid[0].focus();
   return;
 }
 if(sitekey&&!token){
   notice.textContent='Please complete Cloudflare verification before sending.';
   const button=challenge.querySelector('button');
   if(button.hidden||button.disabled)notice.focus();
   else button.focus();
   return;
 }
 const body=new URLSearchParams(new FormData(form));
 if(token)body.set('cf-turnstile-response',token);
 submit.disabled=true;
 notice.textContent='Sending your message…';
 try{
   const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body,signal:AbortSignal.timeout(24000)});
   const data=await response.json();
   if(response.status===200&&data.ok===true)form.reset();
   notice.textContent=data.message||'Delivery could not be confirmed. Please try again.';
   if(response.status===428&&data.siteKey)sitekey=data.siteKey;
   notice.focus();
 }catch{
   notice.textContent='Delivery could not be confirmed. Your message is still here. Try again or use LinkedIn.';
   notice.focus();
 }finally{
   // Siteverify tokens are single use, even if delivery later fails.
   offerVerification();
   submit.disabled=false;
 }
});
form.noValidate=true;
