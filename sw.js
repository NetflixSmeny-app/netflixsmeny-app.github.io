const C="smeny-v5";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.json","icon-180.png","icon-192.png"])));});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// network first, but fall back to the saved copy after 3 s so the app opens fast on a weak connection
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;});
  const cached=()=>caches.match(e.request).then(r=>r||caches.match("index.html"));
  e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r);}};
    const t=setTimeout(()=>cached().then(fin),3000);
    net.then(r=>{clearTimeout(t);fin(r);}).catch(()=>{clearTimeout(t);cached().then(r=>{if(r)fin(r);else if(!done){done=true;res(Response.error());}});});}));});
