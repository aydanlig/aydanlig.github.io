// Offline-Kopie der Übungsseite (nur dieser Ordner):
// erst das Netz (höchstens 4 Sekunden), sonst die zuletzt gespeicherte Version.
const CACHE = "ft-uebung-v1";
const BASE = new URL("./", self.location).pathname;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.add("./")).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  const key = (u.pathname === BASE || u.pathname === BASE + "index.html") ? "./" : u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 4000))]);
      if (r && r.ok) c.put(key, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(key, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
