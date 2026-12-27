/* Keeps a full copy on the phone for offline use. When online, the page itself is
   always fetched fresh, so a new tune shows at once; after 4 seconds without an
   answer, or with no connection, the saved copy opens instead. */
const PRE='doh-tunes-',CACHE=PRE+'540c75e68e',FILES=["./", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const saved=k=>caches.open(CACHE).then(c=>c.match(k,{ignoreSearch:true}));
async function page(){
 const late=new AbortController(),t=setTimeout(()=>late.abort(),4000);
 try{const r=await fetch('./',{cache:'no-cache',signal:late.signal});if(r.ok)return r}catch{}finally{clearTimeout(t)}
 return await saved('./')||fetch('./')}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith(r.mode==='navigate'?page():saved(r).then(m=>m||fetch(r)))});
