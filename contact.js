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
function offerVerification(sitekey){
 challenge.replaceChildren();
 const button=document.createElement('button');
 button.type='button';
 button.textContent='Load Cloudflare verification';
 button.addEventListener('click',()=>{
   button.disabled=true;
   const failure=()=>{notice.textContent='Verification unavailable. Please use LinkedIn or try again later.';button.disabled=false};
   const show=()=>{
     challenge.replaceChildren();
     window.turnstile.render(challenge,{sitekey,action:'contact',size:'flexible',callback:()=>{notice.textContent='Verification complete. Send your message when ready.'},'error-callback':failure});
   };
   if(window.turnstile)return show();
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.onload=show;script.onerror=failure;
   document.head.append(script);
 });
 challenge.append(button);
 button.focus();
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submit.disabled)return;
 const invalid=inputs.filter(input=>!validateField(input));
 if(invalid.length){
   notice.textContent='Please correct the highlighted fields.';
   invalid[0].focus();
   return;
 }
 submit.disabled=true;
 notice.textContent='Sending your message…';
 try{
   const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams(new FormData(form)),signal:AbortSignal.timeout(18000)});
   const data=await response.json();
   if(response.status===200&&data.ok===true){form.reset();challenge.replaceChildren()}
   notice.textContent=data.message||'Delivery could not be confirmed. Please try again.';
   if(response.status===428&&data.siteKey)offerVerification(data.siteKey);
   else notice.focus();
 }catch{
   notice.textContent='Delivery could not be confirmed. Your message is still here. Try again or use LinkedIn.';
   notice.focus();
 }finally{submit.disabled=false}
});
form.noValidate=true;
