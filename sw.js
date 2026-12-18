// Offline support. Page + data are network-first (admin updates show immediately); images/CSS/libs cache-first.
const V = "cfc-v3";
const CORE = ["./", "index.html", "css/style.css", "js/app.js", "js/data.js", "js/soundtrack.js", "js/radio.js", "assets/crest.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const own = u.origin === location.origin, lib = /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (!own && !lib) return;
  if (own && /[?&]t=/.test(u.search)) return; // live-score polling (data.js?t=…) must never be cached
  const fresh = own && (r.mode === "navigate" || /\.(html|js|css)$/.test(u.pathname) || u.pathname.endsWith("/"));
  const put = res => { if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; };
  if (fresh) e.respondWith(fetch(r, { cache: "no-cache" }).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
  else e.respondWith(caches.match(r).then(m => m || fetch(r).then(put)));
});
