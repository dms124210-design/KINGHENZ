/**
 * Created By KINGHENZ
 *
 * push-sw.js — (1) shows the site's phone notifications, (2) lets the app open on a weak connection, (3) shows /offline.html when
 * there is no connection at all and nothing was kept.
 *
 * Weak connection: the app's own files (the app page, its scripts and styles, icons) are ALWAYS asked from the network first, so a
 * good connection always gets the newest version. Every time one arrives it is kept. When the network fails, or is still not
 * answering after a few seconds, the kept copy is used instead (and the network answer, when it finally comes, replaces the copy
 * for next time). API calls, uploads and other sites are never touched.
 */
const OFFLINE_CACHE = 'eh-offline-page-v1', OFFLINE_URL = '/offline.html';
const SHELL_CACHE = 'eh-app-shell-v1';
const GIFT_CACHE = 'eh-gifts-v1';   // gift pictures + animations: downloaded once, kept across app updates (never auto-cleared)
const PAGE_WAIT = 6000, FILE_WAIT = 5000;   // how long the network gets before the kept copy is used
// The app page and the files it starts with are kept as soon as this worker installs, so a kept copy exists from the very first time
// (before, the copy only appeared after the app had been opened once through this worker — a first open on a weak network had nothing).
function _keepAppShell() {
    return caches.open(SHELL_CACHE).then((cache) => fetch(new Request('/app.html', { cache: 'reload' })).then((r) => {
        if (!r.ok) return;
        return r.clone().text().then((html) => {
            const files = new Set();
            html.replace(/(?:src|href)=["'](\/(?:app\/[^"'?#]+|js\/(?:bal-ui|season-art|xmas-deco|gifts)\.js|manifest\.json))/g, (_, f) => { files.add(f); return _; });
            return cache.put(new Request(self.location.origin + '/app.html'), r).then(() => Promise.all([...files].map((f) => fetch(new Request(f, { cache: 'reload' })).then((x) => { if (x.ok) return cache.put(new Request(self.location.origin + f), x); }).catch(() => {}))));
        });
    })).catch(() => {});
}
self.addEventListener('install', (e) => {
    e.waitUntil(Promise.all([
        caches.open(OFFLINE_CACHE).then((c) => fetch(new Request(OFFLINE_URL, { cache: 'reload' })).then((r) => { if (r.ok) return c.put(OFFLINE_URL, r); })).catch(() => {}),
        Promise.race([_keepAppShell(), new Promise((r) => setTimeout(r, 20000))])
    ]).then(() => self.skipWaiting()));
});

// Weak network and nothing kept yet: never the browser's grey "Webpage not available" (net::ERR_FAILED) — this page waits for the
// network and opens the app by itself as soon as it answers (Try now does it at once).
const _retryPage = () => new Response(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KINGHENZ V4</title>
<style>html,body{margin:0;height:100%;background:#030303;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.w{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box}
img{width:84px;height:84px;border-radius:22px;margin-bottom:18px}h2{margin:0 0 8px;font-size:20px}p{margin:0 0 20px;color:#a1a1aa;font-size:14px;line-height:1.5;max-width:320px}
.d{display:inline-block;width:7px;height:7px;margin:0 3px;border-radius:50%;background:#ec4899;animation:b 1.2s infinite}.d:nth-child(2){animation-delay:.2s}.d:nth-child(3){animation-delay:.4s}
@keyframes b{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}
button{margin-top:22px;padding:12px 26px;border:0;border-radius:12px;background:linear-gradient(135deg,#ec4899,#be185d);color:#fff;font-size:15px;font-weight:700}small{display:block;margin-top:14px;color:#71717a;font-size:12px}</style></head>
<body><div class="w"><img src="/img/icons/icon-192.png" alt="" onerror="this.style.display='none'"><h2>Weak connection</h2><p>The app is taking longer to load. It opens by itself as soon as your network answers.</p>
<div><span class="d"></span><span class="d"></span><span class="d"></span></div><button id="t">Try now</button><small id="s"></small></div>
<script>(function(){var n=0,busy=false,s=document.getElementById('s');
function go(){if(busy)return;busy=true;n++;s.textContent='Trying… ('+n+')';var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);
fetch('/app.html',{cache:'no-store',signal:c.signal}).then(function(r){clearTimeout(t);if(r.ok){location.reload();return}throw 0}).catch(function(){clearTimeout(t);busy=false;s.textContent='Still waiting for the network…';setTimeout(go,Math.min(30000,3000*n))});}
document.getElementById('t').onclick=function(){busy=false;go()};window.addEventListener('online',function(){busy=false;go()});setTimeout(go,3000);})();</script></body></html>`, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
self.addEventListener('activate', (e) => e.waitUntil(
    caches.keys().then((names) => Promise.all(names.filter((n) => (/^eh-offline-page-/.test(n) && n !== OFFLINE_CACHE) || (/^eh-app-shell-/.test(n) && n !== SHELL_CACHE)).map((n) => caches.delete(n)))).catch(() => {}).then(() => self.clients.claim())
));
const _offlineFallback = () => caches.open(OFFLINE_CACHE).then((c) => c.match(OFFLINE_URL)).then((r) => r || new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0b0b12;color:#fff;font-family:sans-serif;text-align:center;padding:40px"><h2>KINGHENZ V4</h2><p>Can’t reach the app right now. Check your connection and try again.</p><p><button onclick="location.reload()" style="padding:12px 20px;font-size:16px">Retry</button></p>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }));

// the app's own files: the app page and the scripts / styles / pictures it needs to start
const APP_PAGES = new Set(['/app.html', '/app']);
// the app's own address opens the app at "/" (the main site's "/" is the site, which is left as it was)
const _isAppPage = (url) => APP_PAGES.has(url.pathname) || (url.pathname === '/' && !/^(www\.)?emmyhenz-bot\.name\.ng$/.test(url.hostname));
function _isShellFile(url) {
    if (url.origin !== self.location.origin) return false;
    const p = url.pathname;
    if (p.startsWith('/api/') || p.startsWith('/downloads/') || p.startsWith('/videos/')) return false;
    return p.startsWith('/app/') || /^\/js\/(bal-ui|season-art|xmas-deco|gifts)\.js$/.test(p) || /\.(css|woff2?|png|svg|ico|jpg|webp)$/.test(p) || p === '/manifest.json';
}
// key for the kept copy: the address without ?query for the app page (?pay=…, ?receipt=… are the same page)
const _pageKey = (url) => new Request(self.location.origin + url.pathname);

// network first; the kept copy when the network fails or is too slow; the network answer is kept for next time
function networkFirst(req, key, wait, fallback) {
    return caches.open(SHELL_CACHE).then((cache) => new Promise((resolve) => {
        let settled = false;
        const timer = setTimeout(() => { cache.match(key).then((hit) => { if (!settled && hit) { settled = true; resolve(hit); } }); }, wait);
        fetch(req).then((res) => {
            if (res && res.ok && res.type === 'basic') cache.put(key, res.clone()).catch(() => {});
            clearTimeout(timer);
            if (!settled) { settled = true; resolve(res); }
        }).catch(() => {
            clearTimeout(timer);
            cache.match(key).then((hit) => { if (settled) return; settled = true; resolve(hit || fallback()); });
        });
    })).catch(() => fetch(req));
}

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    let url; try { url = new URL(req.url); } catch (_) { return; }
    if (req.mode === 'navigate') {
        if (url.origin === self.location.origin && _isAppPage(url))
            return e.respondWith(networkFirst(req, _pageKey(url), PAGE_WAIT, () => (self.navigator && self.navigator.onLine === false) ? _offlineFallback() : _retryPage()));
        // any other page: the network as before; when it fails, the offline page (no connection) or the waiting page (weak connection)
        return e.respondWith(fetch(req).catch(() => (self.navigator && self.navigator.onLine === false) ? _offlineFallback() : _retryPage()));
    }
    // Gift pictures and animations (/gifts/…): cache-first from a cache that is never cleared on its own, so each gift is
    // downloaded once and then plays with no re-download and no lag, even after the app updates. gifts.js fills it ahead of
    // time; here we serve from it and quietly keep anything new.
    if (url.origin === self.location.origin && url.pathname.indexOf('/gifts/') === 0) {
        // Videos are asked for in pieces ("Range"); iPhones refuse a video answered with the whole file, so a piece is cut
        // from the saved copy. A piece is never saved (only whole files are); without a saved copy it comes from the network.
        const range = req.headers.get('range');
        return e.respondWith(
            caches.open(GIFT_CACHE).then((c) => c.match(req.url).then((hit) => {
                if (hit) return range ? _piece(hit, range) : hit;
                if (range) return fetch(req);
                return fetch(req).then((r) => { if (r && r.status === 200) c.put(req, r.clone()).catch(() => {}); return r; });
            })).catch(() => fetch(req))
        );
    }
    // the site's own pictures (logo, its coloured versions, icons): the kept copy at once, refreshed quietly in the
    // background. Without a kept copy: the network, tried twice. A weak or switching connection used to leave the logo
    // missing until the page was reloaded.
    if (url.origin === self.location.origin && /^\/(img\/(logo|icons)\/|img\/)?(logo[\w-]*|icon[\w-]*|favicon[\w-]*|default_avatar)\.(png|jpg|webp|svg)$/.test(url.pathname)) {
        return e.respondWith(caches.open(SHELL_CACHE).then((c) => c.match(req).then((hit) => {
            const net = () => fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()).catch(() => {}); return r; });
            const fresh = net().catch(() => new Promise((ok) => setTimeout(ok, 1200)).then(net));
            if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
            return fresh;
        })).catch(() => fetch(req)));
    }
    if (_isShellFile(url)) e.respondWith(networkFirst(req, req, FILE_WAIT, () => Response.error()));
});

// one piece of a saved file, as a "206 Partial Content" answer (what video players expect for a Range request)
function _piece(res, range) {
    return res.clone().blob().then((b) => {
        const size = b.size, m = /bytes=(\d*)-(\d*)/.exec(range || '');
        if (!m) return res;
        let s = m[1] === '' ? Math.max(0, size - (+m[2] || 0)) : +m[1];
        const e = m[1] === '' || m[2] === '' ? size - 1 : Math.min(+m[2], size - 1);
        if (s >= size || s > e) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
        return new Response(b.slice(s, e + 1), { status: 206, statusText: 'Partial Content', headers: {
            'Content-Type': res.headers.get('Content-Type') || 'video/mp4', 'Content-Range': 'bytes ' + s + '-' + e + '/' + size,
            'Content-Length': String(e - s + 1), 'Accept-Ranges': 'bytes' } });
    });
}

self.addEventListener('push', (e) => {
    let d = {};
    try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
    // an open site / app is told at once (a gift then plays straight away, instead of on its next check or after reopening it)
    const tell = self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((list) => { for (const c of list) { try { c.postMessage({ type: 'eh-push', tag: d.tag || '', url: d.url || '', title: d.title || '' }); } catch (_) {} } })
        .catch(() => {});
    e.waitUntil(Promise.all([tell, self.registration.showNotification(d.title || 'KINGHENZ V4', {
        body: d.body || '',
        icon: '/img/icons/icon-192.png',
        badge: '/img/icons/icon-192.png',
        tag: d.tag || undefined,
        data: { url: d.url || '/' }
    })]));
});

self.addEventListener('notificationclick', (e) => {
    e.notification.close();
    const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
        for (const c of list) {
            if (c.url.startsWith(self.location.origin)) {
                c.postMessage({ type: 'eh-open', url });   // the open page goes there itself (works even when this worker does not control it)
                return c.focus();
            }
        }
        return self.clients.openWindow(url);
    }));
});
