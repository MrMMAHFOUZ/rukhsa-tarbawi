const CACHE = 'rukhsa-202612301051';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'pz-data').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  if (url.pathname.includes('/au/')) return;   // listening clips: the browser fetches them itself (Safari asks for parts of the file)
  const net = url.origin === location.origin ? fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req);   // revalidate: never serve a stale page
  e.respondWith(net.then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
// «تذكير المذاكرة»: the push arrives empty; the text is written here from the note the app left (day, answers today, goal, streak, first name)
const arN = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? n + ' ' + few : n + ' ' + many;
const qs = n => arN(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا'), ds = n => arN(n, 'يوم واحد', 'يومين', 'أيام', 'يومًا');
async function remText() {
  let o = {}; try { const r = await (await caches.open('pz-data')).match('./__rem'); if (r) o = await r.json(); } catch (e) {}
  const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), n = o.day === d ? o.n : 0, goal = o.goal || 20, st = o.last >= d - 1 ? o.streak : 0, hi = o.name ? ' يا ' + o.name : '';
  if (o.test && Date.now() - o.test < 120000) return ['✅ التذكير يعمل' + hi, 'سيصلك إشعار مثل هذا في وقتك اليومي.'];
  if (n >= goal) return ['🎯 أحسنت' + hi, 'أنجزت هدفك اليوم. نراك غدًا بإذن الله.'];
  if (n > 0) return ['💪 اقتربت من هدفك' + hi, 'المتبقي اليوم: ' + qs(goal - n) + '.'];
  if (st > 1) return ['🔥 حافظ على سلسلتك' + hi, 'أنجزت هدفك ' + ds(st) + ' متتالية. أكمل اليوم حتى لا تنقطع.'];
  return [['📚 حان وقت المذاكرة' + hi, 'هدفك اليوم ' + qs(goal) + '. ابدأ بسؤال واحد.'], ['🎯 مهمتك اليومية جاهزة' + hi, 'دقائق قليلة كل يوم تقرّبك من هدفك.'], ['⭐ خطوة صغيرة اليوم' + hi, 'راجع أخطاءك أو تدرّب على معيار جديد.']][d % 3];
}
self.addEventListener('push', e => e.waitUntil(remText().then(([t, b]) => self.registration.showNotification(t, { body: b, icon: 'icon-192.png', lang: 'ar', dir: 'rtl', tag: 'pz-rem', renotify: true }))));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./'))); });