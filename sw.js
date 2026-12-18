const CACHE='cashflow-shell-v2-36';
const root=new URL('./',self.location.href), shell=new URL('index.html',root).href;
const assets=['index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(assets.map(x=>new Request(new URL(x,root),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
if(r.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL(shell).pathname)){
 event.respondWith((async()=>{const c=await caches.open(CACHE), cached=await c.match(shell);
 // Explicit updater navigation or a different requested build must try the network.
 const explicit=u.searchParams.has('_update')||(u.searchParams.has('v')&&u.searchParams.get('v')!=='account-typography-v2-34');
 if(cached&&!explicit)return cached;
 try{const res=await fetch(r,{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('Network');return res;}catch(e){return cached||Response.error();}
 })());return;
}
if(assets.slice(1).some(x=>u.href===new URL(x,root).href))event.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)));
});
