// Primero internet, para mostrar siempre lo último. Si no hay señal, lo último que se guardó.
const CAJA = 'beneficios-1';
const BASE = ['./', 'app.js', 'datos/indice.json', 'iconos/icono-192.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(c => c.addAll(BASE)));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('beneficios-') && k !== CAJA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function deInternet(pedido, clave) {
  const r = await fetch(pedido);
  if (r.ok) (await caches.open(CAJA)).put(clave, r.clone());
  return r;
}

async function primeroInternet(pedido, clave) {
  const red = deInternet(pedido, clave);
  red.catch(() => {});
  const guardado = await caches.match(clave);
  if (!guardado) return red;
  // con mala señal no se espera más de 4 segundos
  const lento = new Promise(ok => setTimeout(ok, 4000, guardado));
  return Promise.race([red.catch(() => guardado), lento]);
}

self.addEventListener('fetch', e => {
  const p = e.request, u = new URL(p.url);
  if (p.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(p).then(r => r || deInternet(p, p)));
  } else if (u.origin === location.origin) {
    e.respondWith(primeroInternet(p, p.mode === 'navigate' ? './' : p));
  }
});
