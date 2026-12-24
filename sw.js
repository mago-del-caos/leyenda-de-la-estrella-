// Service worker de «La Leyenda de la Estrella»: red primero, caché de respaldo.
// Así las actualizaciones llegan al momento y el juego sigue abriendo sin conexión.
const CACHE = 'leyenda-v11';
const ARCHIVOS = [
  './', 'index.html', 'manifest.json',
  'sprites.js', 'datos.js', 'textos.js', 'mundo.js', 'musica.js', 'juego.js',
  'icono-192.png', 'icono-512.png', 'icono-180.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
