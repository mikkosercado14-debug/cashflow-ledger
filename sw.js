const CACHE='cashflow-shell-v2-12';
const root=new URL('./',self.location.href);const shell=new URL('index.html',root).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(['index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'].map(x=>new Request(new URL(x,root),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
if(r.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL(shell).pathname)){event.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r,{cache:'no-store'});if(!res.ok)throw Error('Network');await c.put(shell,res.clone());return res;}catch(e){return await c.match(shell)||Response.error();}})());return;}
if(['manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'].some(x=>u.href===new URL(x,root).href))event.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match(r))));
});
