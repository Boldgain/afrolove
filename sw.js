// Garde les fichiers sur le téléphone pour ouvrir Afrolove plus vite
const CACHE = "afrolove-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, url = new URL(r.url);
  if(r.method !== "GET" || r.headers.has("range")) return;
  const firebase = url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/");
  if(url.origin !== location.origin && !firebase) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const garde = await cache.match(r, {ignoreSearch: r.mode === "navigate"});
    const reseau = fetch(r).then(async rep => {
      if(rep.ok) await cache.put(r, rep.clone());
      return rep;
    });
    if(!garde) return reseau;
    e.waitUntil(reseau.catch(() => {}));
    if(r.mode !== "navigate") return garde;
    // Pages : version en ligne, sinon la copie après 3 secondes
    return Promise.race([reseau, new Promise(ok => setTimeout(() => ok(garde), 3000))]).catch(() => garde);
  })());
});
