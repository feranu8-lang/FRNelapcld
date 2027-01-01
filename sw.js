const V = 'polsuska-2.40.0';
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
}
/* d.s: [nama, berhenti 1/0, tulisan jam, selesai ms, tiba ms, kode]. Gambar garis stasiun 2:1; kalau gagal hasilnya null dan notifikasi memakai daftar tulisan */
function posNotif(d, kini) {
  var st = d.s.filter(function (x) { return x[1]; }), i = st.findIndex(function (x) { return x[3] > kini; }); if (i < 0) return null;
  return { st: st, i: i, di: i > 0 && st[i][4] <= kini, awal: !i, lewat: d.s.filter(function (x) { return !x[1] && x[3] > kini; }).slice(0, 3) };
}
function barisNotif(d, kini) {
  var p = posNotif(d, kini), x = p && p.st[p.i]; if (!x) return null;
  return p.awal ? 'Berangkat ' + x[2] + '  ' + x[0] : p.di ? 'Sedang berhenti di ' + x[0] + ', berangkat ' + x[2].split('-').pop() : 'Berhenti ' + x[2] + '  ' + x[0];
}
/* menggambar langsung ke kanvas, tanpa jeda; dipakai contoh di Profil dan gambar notifikasi */
function lukisNotif(v, d, kini) {
    var p = posNotif(d, kini); if (!p || p.st.length < 2 || d.s[0][4] === undefined) return false;
    var S = 3, W = 340, H = 170; v.width = W * S; v.height = H * S;
    var c = v.getContext('2d'), LT = { putih: ['#ffffff', '#fff8e8', '#ffecc6', '#52647a'], biru: ['#1d4a78', '#0d2540', '#0b1d33', '#9fb3cc'], hitam: ['#1c1f24', '#0e1013', '#08090b', '#a3abb7'], ungu: ['#4a3470', '#271c42', '#1b1330', '#b9aed3'], hijau: ['#17524a', '#0c302c', '#082320', '#9fc4bc'], cokelat: ['#54402c', '#2d2219', '#1f1711', '#c9b9a6'] }, L = LT[d.t] || LT.biru, W1 = d.t === 'putih' ? { tx: '#10283f', em: '#ad5a00', ti: '#f7a823', tp: '#ad5a00', hj: '#1f9d61', ht: '#12713f', sr: '#e08a1e', gs: 'rgba(224,138,30,.5)', pm: 'rgba(16,40,63,.15)', br: 'rgba(245,170,40,.3)', pn: '#10283f' } : { tx: '#fff', em: '#ffd166', ti: '#ffd166', tp: '#fff', hj: '#3ecf8e', ht: '#8fe3bd', sr: '#f59e3b', gs: 'rgba(245,158,59,.55)', pm: 'rgba(255,255,255,.14)', br: 'rgba(0,0,0,.26)', pn: '#fff' }, RD = L[3], EM = W1.em, HJ = W1.hj, g = c.createLinearGradient(0, 0, W, H);
    c.scale(S, S); g.addColorStop(0, L[0]); g.addColorStop(.6, L[1]); g.addColorStop(1, L[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var tulis = function (t, x, y, u, b, w, r, m) { c.textAlign = r || 'left'; c.fillStyle = w; do { c.font = b + ' ' + u + 'px Roboto, sans-serif'; u -= .5; } while (m && u > 8 && c.measureText(t).width > m); c.fillText(t, x, y); };
    var garis = function (a, b, y, w, t) { c.strokeStyle = w; c.lineWidth = t; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); };
    var bulat = function (x, y, r, isi, tepi, t) { c.beginPath(); c.arc(x, y, r, 0, 7); if (isi) { c.fillStyle = isi; c.fill(); } if (tepi) { c.strokeStyle = tepi; c.lineWidth = t; c.stroke(); } };
    var kol = (W - 28) / 3; p.lewat.forEach(function (x, i) { var z = 14 + i * kol; bulat(z + 5, 15, 3.6, null, RD, 1.8); tulis(x[2], z + 13, 20, 13.5, 700, W1.tx); tulis(x[0], z, 35, 12.5, 400, RD, 'left', kol - 6); });
    if (!p.lewat.length) tulis('Tidak ada lagi stasiun yang hanya dilewati', 14, 27, 12.5, 400, RD);
    garis(14, W - 14, 44, W1.pm, 1);
    var a0 = Math.max(0, Math.min(p.i - 1, p.st.length - 5)), s = p.st.slice(a0, a0 + 5), k = p.i - a0, n = s.length, X = function (i) { return 38 + i * (W - 76) / (n - 1); }, y = 87, x = s[k], a = s[k - 1];
    var px = p.di || p.awal ? X(k) : X(k - 1) + Math.max(.14, Math.min(.76, (kini - a[3]) / Math.max(1, x[4] - a[3]))) * (X(k) - X(k - 1));
    garis(X(0), X(n - 1), y, W1.gs, 3); garis(X(0), px, y, HJ, 3.5);
    s.forEach(function (z, i) { var l = i < k, b = i === k, w = b ? EM : l ? W1.ht : W1.tx, lb = (W - 76) / (n - 1) - 6; tulis(z[2].split('-')[0], X(i), y - 18, b ? 16.5 : 14, b ? 900 : 700, w, 'center'); bulat(X(i), y, b ? 9 : 6.5, b ? W1.ti : l ? HJ : L[1], b ? W1.tp : l ? HJ : W1.sr, b ? 3 : 2.2); tulis(z[5] || z[0], X(i), y + 26, b ? 15.5 : 14, b ? 900 : 700, w, 'center', Math.min(lb, 74)); });
    if (!p.di && !p.awal) { c.fillStyle = W1.pn; c.beginPath(); c.moveTo(px - 8, y - 5.5); c.lineTo(px + 2.5, y - 5.5); c.lineTo(px + 8.5, y); c.lineTo(px + 2.5, y + 5.5); c.lineTo(px - 8, y + 5.5); c.fill(); }
    c.fillStyle = W1.br; c.fillRect(0, 124, W, 46);
    var mn = Math.round((x[3] - x[4]) / 60000), akhir = p.i === p.st.length - 1;
    tulis(p.awal ? 'Berangkat dari' : p.di ? 'Sedang berhenti' : 'Berhenti berikutnya', 14, 143, 12, 400, RD); tulis(x[0], 14, 160, 15, 800, W1.tx, 'left', 175);
    tulis(x[2].replace('-', ' - '), W - 14, 146, 18, 900, EM, 'right'); tulis(p.awal ? 'stasiun awal' : akhir ? 'stasiun akhir' : p.di ? 'berangkat ' + x[2].split('-').pop() : mn > 0 ? 'berhenti ' + mn + ' menit' : '', W - 14, 161, 12, 400, RD, 'right');
    return true;
}
async function gambarNotif(d, kini) {
  try {
    if (typeof OffscreenCanvas === 'undefined') return null; var v = new OffscreenCanvas(1020, 510); if (!lukisNotif(v, d, kini)) return null;
    var u = new Uint8Array(await (await v.convertToBlob({ type: 'image/jpeg', quality: .92 })).arrayBuffer()), t = ''; for (var i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return 'data:image/jpeg;base64,' + btoa(t);
  } catch (e) { return null; }
}
async function opsiNotif(d, kini) {
  var b = { tag: 'jam-ka', icon: 'icon-192.png', silent: true, requireInteraction: true, data: d, actions: [{ action: 'segar', title: 'Perbarui' }] }, g = await gambarNotif(d, kini);
  b.body = g ? barisNotif(d, kini) : susunNotif(d, kini); if (g) b.image = g;
  if (!b.body) { b.body = 'Sudah sampai di ' + d.akhir + '. Buka aplikasi untuk KA berikutnya.'; b.actions = []; }
  return b;
}/*NS*/
self.addEventListener('notificationclick', e => {
  const n = e.notification, d = n.data || {};
  if (e.action === 'segar' && d.s) {
    const kini = Date.now();
    e.waitUntil(opsiNotif(d, kini).then(o => self.registration.showNotification(d.judul, o)));
    return;
  }
  const u = new URL('./?buka=jadwal', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(a => { const c = a[0]; if (c) { c.postMessage('buka-jadwal'); return c.focus(); } return self.clients.openWindow(u); }));
});
