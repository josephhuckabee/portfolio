'use strict';
const {domainToASCII}=require('node:url');
const limit=40000;
const fields=new Set(['name','email','subject','message','website','ticket','cf-turnstile-response']);

// Accept Vercel's parsed fields or a raw URL-encoded Node request.
async function readFields(req){
 let body=req.body;
 if(body==null){
   const chunks=[];
   let bytes=0;
   for await(const chunk of req){
     bytes+=Buffer.byteLength(chunk);
     if(bytes>limit)throw new RangeError();
     chunks.push(Buffer.from(chunk));
   }
   body=Buffer.concat(chunks);
 }
 if(Buffer.isBuffer(body)){
   if(body.length>limit)throw new RangeError();
   body=new TextDecoder('utf-8',{fatal:true}).decode(body);
 }
 if(Buffer.byteLength(typeof body==='string'?body:JSON.stringify(body))>limit)throw new RangeError();
 if(typeof body==='string'){
   const result=Object.create(null);
   for(const [key,value] of new URLSearchParams(body)){
     if(!fields.has(key)||Object.hasOwn(result,key))throw Error();
     result[key]=value;
   }
   body=result;
 }
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error();
 for(const [key,value] of Object.entries(body)){
   if(!fields.has(key)||typeof value!=='string'||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069\ufffd]/u.test(value))throw Error();
   if(key!=='message'&&/[\t\r\n\u2028\u2029]/u.test(value))throw Error();
 }
 if(body.website)throw Error();
 return body;
}

function mailbox(value){
 const parts=value.split('@');
 if(parts.length!==2||value.length>254)return;
 const [local,raw]=parts;
 if(!local||Buffer.byteLength(local)>64||local.startsWith('.')||local.endsWith('.')||local.includes('..'))return;
 if(!/^[\p{L}\p{N}\p{M}.!#$%&'*+/=?^_`{|}~-]+$/u.test(local))return;
 if(!/^[\p{L}\p{N}\p{M}.-]+$/u.test(raw))return;
 const domain=domainToASCII(raw).toLowerCase();
 const labels=domain.split('.');
 if(labels.length<2||/^\d+$/.test(labels.at(-1))||labels.some(s=>!s||s.length>63||!/^[a-z0-9-]+$/.test(s)||s.startsWith('-')||s.endsWith('-')))return;
 const address=local+'@'+domain;
 if(Buffer.byteLength(address)<=254)return address;
}

const clean=value=>(value||'').trim().normalize('NFC').replace(/\r\n?|[\u2028\u2029]/g,'\n');
const markup=/<\/?[a-z][^<>]*>|<!(?:--|doctype)|(?:javascript|vbscript)\s*:|data:\s*text\/html/i;
function validate(body){
 const name=clean(body.name),subject=clean(body.subject),message=clean(body.message);
 const email=mailbox((body.email||'').trim());
 const errors={};
 if(!/\p{L}/u.test(name)||name.length>100||markup.test(name)||/https?:\/\//i.test(name))errors.name='Enter a name of up to 100 characters without links or markup.';
 if(!email)errors.email='Enter a valid address such as name@example.com.';
 if(subject.length<2||subject.length>150||!/[\p{L}\p{N}]/u.test(subject)||markup.test(subject))errors.subject='Use 2 to 150 characters of plain text for the subject.';
 if(message.length<8||message.length>3000||!/[\p{L}\p{N}]/u.test(message)||markup.test(message))errors.message='Use 8 to 3,000 characters of plain text for the message.';
 if(Object.keys(errors).length)return {errors};

 // Combine narrow signals. Never treat a language, country or uncommon name as spam.
 const values=[name,subject,message];
 const repeated=/(\S)\1{11,}/u.test(message)||/\b([a-z0-9]{3,})(?:\s+\1){5,}\b/i.test(message);
 const randomFields=values.every(s=>/^[A-Za-z0-9]{10,}$/.test(s)&&
   ((s.match(/[a-z][A-Z]/g)||[]).length>=2||(/\d/.test(s)&&/[A-Z]/.test(s)&&/[a-z]/.test(s))));
 const links=(message.match(/https?:\/\/|www\./gi)||[]).length;
 if(randomFields||links>5||new Set(values.map(s=>s.toLowerCase())).size===1||
    (repeated&&message.length<150))return {errors:{message:'Describe your inquiry in a few words and avoid repeated text or lists of links.'}};
 return {name,email,subject,message};
}
module.exports={limit,readFields,validate,mailbox};
