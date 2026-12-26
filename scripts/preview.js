'use strict';
// Local preview owns only the allowlisted output. No mail or verification calls.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const config=require('../vercel.json'),contact=require('../api/contact');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.xml':'application/xml','.txt':'text/plain','.gif':'image/gif','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.mp4':'video/mp4','.vtt':'text/vtt'};
const port=Number(process.env.PORT||3000);
const rules=config.headers.map(({source,headers})=>({
  matches:source.includes('(')?new RegExp('^'+source+'$'):null,source,headers
}));
http.createServer(async(req,res)=>{
 try{
   const route=new URL(req.url,'http://localhost').pathname;
   for(const {source,matches,headers} of rules){
     if(matches?matches.test(route):source===route){
       for(const {key,value} of headers)res.setHeader(key,value);
     }
   }
   res.setHeader('X-Robots-Tag','noindex');
   res.setHeader('Cache-Control','no-store');
   if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)){res.writeHead(400);return res.end()}
   if(route==='/api/contact'){req.localPreview=true;return await contact(req,res)}
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
   const redirect=config.redirects.find(item=>item.source===route);
   if(redirect){res.writeHead(308,{Location:redirect.destination});return res.end()}
   let file='_site'+(route==='/'?'/index.html':route);
   if(!/^_site\/[a-z0-9-]+(\/[a-z0-9-]+)?\.[a-z0-9]+$/.test(file)||!types[path.extname(file)]||!fs.existsSync(file)||!fs.lstatSync(file).isFile()){
     res.statusCode=404;file='_site/404.html';
   }
   const type=types[path.extname(file)];
   res.setHeader('Content-Type',type);
   let body=fs.readFileSync(file);
   if(/text|xml/.test(type)&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){
     res.setHeader('Content-Encoding','gzip');res.setHeader('Vary','Accept-Encoding');body=zlib.gzipSync(body);
   }
   res.setHeader('Content-Length',body.length);
   res.end(req.method==='HEAD'?null:body);
 }catch{res.statusCode=500;res.end('Preview unavailable.')}
}).listen(port,'127.0.0.1',()=>console.log('Local preview http://localhost:'+port+'/work.html'));
