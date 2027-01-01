const V = 'polsuska-2.39.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'baca.js', 'baca.bin'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).pathname.endsWith('/versi.json')) return;
  if (r.mode === 'navigate') {
    let simpan;
    const jaring = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); simpan = caches.open(V).then(c => c.put('index.html', cp)); } return res; });
    e.waitUntil(jaring.then(() => simpan).catch(() => {}));
    const simpanan = () => caches.match('index.html');
    e.respondWith(Promise.race([
      jaring.catch(() => simpanan().then(h => h || Response.error())),
      new Promise(ok => setTimeout(() => simpanan().then(h => { if (h) ok(h); }), 2500))
    ]));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
/*SN*/function susunNotif(d, kini) {
  var a = d.s.filter(function (x) { return x[3] > kini; }), M = 5, L = [], t = function (x) { return (x[1] ? '\u25cf ' : '\u25cb ') + x[2] + '  ' + x[0]; };
  if (!a.length) return null;
  var k = a.findIndex(function (x) { return x[1]; }), sisa = a.slice(M).filter(function (x) { return x[1]; });
  if (k > 0) L.push('Berhenti ' + a[k][2] + '  ' + a[k][0]);
  a.slice(0, M).forEach(function (x) { L.push(t(x)); });
  if (sisa.length && a.length > M + sisa.length) L.push('\u22ee');
  if (sisa.length <= 2) sisa.forEach(function (x) { L.push(t(x)); });
  else L.push('Lalu: ' + sisa.map(function (x) { return x[2].split('-')[0] + ' ' + x[0]; }).join(' \u00b7 '));
  return L.join('\n');
}/*NS*/
self.addEventListener('notificationclick', e => {
  const n = e.notification, d = n.data || {};
  if (e.action === 'segar' && d.s) {
    const isi = susunNotif(d, Date.now());
    e.waitUntil(self.registration.showNotification(d.judul, { body: isi || 'Sudah sampai di ' + d.akhir + '. Buka aplikasi untuk KA berikutnya.', tag: 'jam-ka', icon: 'icon-192.png', silent: true, requireInteraction: true, data: d, actions: isi ? [{ action: 'segar', title: 'Perbarui' }] : [] }));
    return;
  }
  const u = new URL('./?buka=jadwal', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(a => { const c = a[0]; if (c) { c.postMessage('buka-jadwal'); return c.focus(); } return self.clients.openWindow(u); }));
});
