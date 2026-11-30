const VERSION='1.0.4';
const PREFIX='tct-'+encodeURIComponent(self.registration.scope)+'-';
const CACHE=PREFIX+VERSION;
const LEGACY=new Set(['tct-v1.0.0','tct-v1.0','tct-v1.0.1-en','tct-v1.0.2-en']);
const ASSETS=['./index.html','./style-1.0.4.css','./app-1.0.4.js','./engine-1.0.4.js','./content-1.0.4.json','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);await c.addAll(ASSETS.map(a=>new Request(absolute(a),{cache:'reload'})));
 const shell=await c.match(absolute('./index.html'));const content=await c.match(absolute('./content-1.0.4.json'));
 if(!shell||!(await shell.text()).includes('app-1.0.4.js')||!content||(await content.json()).version!==VERSION){await caches.delete(CACHE);throw Error('Incomplete release');}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if((key.startsWith(PREFIX)||LEGACY.has(key))&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{const c=await caches.open(CACHE);try{const response=await fetch(req,{cache:'no-cache'});if(response.ok){const html=await response.clone().text();if(html.includes('app-1.0.4.js'))await c.put(absolute('./index.html'),response.clone());return response;}return response;}catch(e){return (await c.match(absolute('./index.html')))||Response.error();}})());return;
 }
 if(!ASSETS.some(a=>absolute(a)===url.href))return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req);if(hit)return hit;const response=await fetch(req,{cache:'no-cache'});if(response.ok)await c.put(req,response.clone());return response;})());
});
