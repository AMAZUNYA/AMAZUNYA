const CACHE='amazunya-v3-3-messagerie-fiabilisee-20261202';
const FILES=['./','./index.html','./styles.css','./src/main.js','./src/profiles-v31.js','./src/listings-v32.js','./src/messaging-v33.js','./src/supabase-client.js','./src/supabase-config.js','./src/data.js','./manifest.webmanifest','./assets/amazunya-logo.jpg','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))));self.clients.claim()});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  // Préférer le réseau en ligne pour afficher rapidement les nouvelles versions GitHub Pages.
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{});}
    return response;
  }).catch(()=>caches.match(event.request)));
});
