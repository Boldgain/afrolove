// Pages et code : toujours la dernière version ; la copie du téléphone sert si le réseau est trop lent
const CACHE = "afrolove-v7";
const FB = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const FICHIERS = ["accueil.html","profil.html","com.js","editor.js","stories.js","nav.js","matchs.html","index.html","membres.html","salon.html","logo-final.png",
  FB+"app.js", FB+"auth.js", FB+"firestore.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE)
  .then(c => Promise.allSettled(FICHIERS.map(f => c.add(new Request(f, {cache:"reload"}))))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, url = new URL(r.url);
  if(r.method !== "GET" || r.headers.has("range")) return;
  const firebase = r.url.startsWith(FB);
  if(url.origin !== location.origin && !firebase) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const garde = await cache.match(r, {ignoreSearch: r.mode === "navigate"});
    if(garde && firebase) return garde;
    const reseau = fetch(r, firebase ? {} : {cache:"no-cache"}).then(async rep => {
      if(rep.ok) await cache.put(r, rep.clone());
      return rep;
    });
    if(!garde) return reseau;
    e.waitUntil(reseau.catch(() => {}));
    if(!/\.(html|js)$|\/$/.test(url.pathname) || firebase) return garde;
    const delai = new Promise(ok => setTimeout(() => ok(garde), 1200));
    return Promise.race([reseau.then(rep => rep.ok ? rep : garde).catch(() => garde), delai]);
  })());
});
