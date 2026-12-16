/* Hors ligne : on essaie le réseau (pour avoir la dernière version), sinon la copie gardée.
   Aucune donnée ici : les chiffres restent dans le localStorage de l'appareil. */
const V="patrimoine-v13";
const FICHIERS=["./","index.html","manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  const copie=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined));
  e.respondWith(new Promise(fini=>{
    let fait=false;
    const rend=x=>{ if(!fait&&x){ fait=true; fini(x); } };
    const t=setTimeout(()=>copie().then(rend),3000);
    fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>{
      clearTimeout(t);
      if(res.ok){ const c=res.clone(); caches.open(V).then(x=>x.put(r,c)); }
      rend(res);
    }).catch(()=>{
      clearTimeout(t);
      copie().then(m=>{ rend(m||Response.error()); });
    });
  }));
});
