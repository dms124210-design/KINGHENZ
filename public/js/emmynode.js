/* EmmyNode — the bot's own control panel (a hosting-panel look): Console and Files, Start / Reconnect / Stop.
   Used by the app (Terminal button) and by the web page /node/<number>.
   EmmyNode.mount(el, { num, call(method, path, body) -> Promise<{ status, d }>, deviceId, toast(text) })
   Nothing is saved on the server: the console shows the bot's live lines from the server it runs on. */
(function () {
  'use strict';
  var MONO = 'ui-monospace,"JetBrains Mono","SF Mono",SFMono-Regular,"Roboto Mono",Menlo,Consolas,monospace';
  var CSS = [
    '.en{--bg:#0a0d14;--pn:#0f1420;--pn2:#141b2a;--ln:#1f2a3d;--tx:#d7deea;--t2:#8592a8;--t3:#4c5870;--gr:#22c55e;--rd:#ef4444;--bl:#3b82f6;--am:#f59e0b;--cy:#22d3ee;--vi:#a78bfa;display:flex;flex-direction:column;gap:10px;color:var(--tx);font:13px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;min-height:100%}',
    '.en *{box-sizing:border-box}',
    '.en-top{display:flex;align-items:center;gap:11px;padding:12px;border-radius:14px;background:linear-gradient(135deg,#101828,#0f1420 60%);border:1px solid var(--ln)}',
    '.en-logo{width:46px;height:46px;border-radius:13px;flex:none;display:grid;place-items:center;background:radial-gradient(circle at 30% 30%,rgba(14,165,233,.25),transparent 60%),radial-gradient(circle at 75% 70%,rgba(249,115,22,.28),transparent 60%),#0b1220;border:1px solid #2a3550;overflow:hidden}',
    '.en-logo img,.en-logo svg{width:100%;height:100%;display:block}',
    '.en-id{flex:1;min-width:0}.en-id b{display:block;font-size:15px;font-weight:800;letter-spacing:.01em}.en-id b span{background:linear-gradient(90deg,#38bdf8,#f97316);-webkit-background-clip:text;background-clip:text;color:transparent}',
    '.en-id small{display:block;color:var(--t2);font:600 11px ' + MONO + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.en-pill{flex:none;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;font:700 11px ' + MONO + ';letter-spacing:.04em;text-transform:uppercase;background:#1a2233;color:var(--t2)}',
    '.en-pill i{width:7px;height:7px;border-radius:50%;background:currentColor}',
    '.en-pill.on{background:rgba(34,197,94,.12);color:#4ade80}.en-pill.on i{box-shadow:0 0 8px #4ade80}',
    '.en-pill.off{background:rgba(239,68,68,.12);color:#f87171}.en-pill.wa{background:rgba(245,158,11,.12);color:#fbbf24}',
    '.en-pill.wa i{animation:enPulse 1s ease-in-out infinite}@keyframes enPulse{50%{opacity:.25}}',
    '.en-pw{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '.en-pw button{display:flex;align-items:center;justify-content:center;gap:7px;height:42px;border-radius:11px;border:1px solid transparent;font:800 13px system-ui,sans-serif;color:#fff;cursor:pointer;transition:opacity .2s,filter .2s,transform .1s}',
    '.en-pw button:active{transform:scale(.97)}.en-pw button svg{width:15px;height:15px}',
    '.en-pw .st{background:linear-gradient(180deg,#22c55e,#16a34a)}.en-pw .rc{background:linear-gradient(180deg,#3b82f6,#2563eb)}.en-pw .sp{background:linear-gradient(180deg,#ef4444,#dc2626)}',
    '.en-pw button[disabled]{opacity:.28;filter:saturate(.3);cursor:not-allowed}',
    '.en-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--pn);border:1px solid var(--ln)}',
    '.en-tabs button{flex:1;height:34px;border:0;border-radius:9px;background:none;color:var(--t2);font:700 12.5px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}',
    '.en-tabs button.on{background:var(--pn2);color:var(--tx);box-shadow:inset 0 0 0 1px var(--ln)}.en-tabs svg{width:14px;height:14px}',
    '.en-win{display:flex;flex-direction:column;height:max(420px,calc(100vh - 290px));height:max(420px,calc(100dvh - 290px));border-radius:10px;overflow:hidden;background:#0c1017;border:1px solid var(--ln);box-shadow:0 14px 34px -22px rgba(0,0,0,.9)}',
    '.en-wh{display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;background:#0f141d;border-bottom:1px solid var(--ln);font:600 11px ' + MONO + ';color:var(--t2)}',
    '.en-wh svg{width:13px;height:13px;flex:none;color:#64748b}.en-wh em{margin-left:auto;font-style:normal;display:inline-flex;align-items:center;gap:6px;font:700 10px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748b}.en-wh em i{width:6px;height:6px;border-radius:50%;background:#475569}.en-wh em.on{color:#4ade80}.en-wh em.on i{background:#22c55e;box-shadow:0 0 6px #22c55e}',
    '.en-wh .d{display:none}.en-wh .d i{width:10px;height:10px;border-radius:50%}.en-wh .d i:nth-child(1){background:#ff5f57}.en-wh .d i:nth-child(2){background:#febc2e}.en-wh .d i:nth-child(3){background:#28c840}',
    '.en-wh span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.en-con{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 8px;font:11.5px/1.62 ' + MONO + ';-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    '.en-bn{white-space:pre;font:700 clamp(8px,2.75vw,11.5px)/1.2 ' + MONO + ';letter-spacing:-.02em;margin:2px 0 4px;overflow:hidden;animation:enHue 9s linear infinite}@keyframes enHue{to{filter:hue-rotate(360deg)}}',
    '.en-tag{color:var(--t2);margin:0 0 10px;font-size:10.5px}',
    '.en-l{display:flex;gap:7px;align-items:baseline;white-space:pre-wrap;overflow-wrap:anywhere;padding:.5px 0}',
    '.en-l .t{flex:none;color:var(--t3)}.en-l .m{flex:1;min-width:0}',
    '.en-l .k{flex:none;font-weight:800;font-size:10px;letter-spacing:.04em;padding:0 4px;border-radius:4px;line-height:1.6}',
    '.k-npm{color:#f87171;background:rgba(248,113,113,.12)}.k-sys{color:#60a5fa;background:rgba(96,165,250,.12)}.k-ok{color:#4ade80;background:rgba(74,222,128,.12)}.k-wa{color:#22d3ee;background:rgba(34,211,238,.12)}',
    '.k-cmd{color:#fbbf24;background:rgba(251,191,36,.12)}.k-err{color:#f87171;background:rgba(248,113,113,.14)}.k-warn{color:#fbbf24;background:rgba(251,191,36,.1)}.k-log{color:#94a3b8;background:rgba(148,163,184,.1)}.k-node{color:#c4b5fd;background:rgba(196,181,253,.12)}',
    '.m-ok{color:#86efac}.m-err{color:#fca5a5}.m-warn{color:#fde68a}.m-dim{color:var(--t2)}.m-pk{color:#c4b5fd}',
    '.en-pr{color:#4ade80}.en-pr b{color:#60a5fa;font-weight:600}',
    '.en-bar{color:#22d3ee}.en-bar u{text-decoration:none;color:#1e293b}',
    '.en-cur{display:inline-block;width:7px;height:13px;background:#d7deea;vertical-align:-2px;animation:enB 1.05s steps(1) infinite}@keyframes enB{50%{opacity:0}}',
    '.en-sep{color:#334155;margin:6px 0 4px}',
    '.en-code{margin:8px 0;padding:12px;border-radius:12px;background:linear-gradient(135deg,rgba(34,211,238,.08),rgba(167,139,250,.08));border:1px dashed rgba(167,139,250,.45);text-align:center;font-family:system-ui,sans-serif}',
    '.en-code small{display:block;color:var(--t2);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}',
    '.en-code .cd{display:block;margin:6px 0 8px;font:800 24px ' + MONO + ';letter-spacing:.14em;color:#fff}',
    '.en-code button{height:32px;padding:0 14px;border-radius:9px;border:1px solid rgba(167,139,250,.5);background:rgba(167,139,250,.14);color:#e9d5ff;font:700 12px system-ui,sans-serif;cursor:pointer}',
    '.en-code p{margin:9px 0 0;color:var(--t2);font-size:11.5px;line-height:1.5}',
    '.en-sb{display:flex;align-items:center;gap:12px;height:26px;padding:0 12px;background:var(--pn);border-top:1px solid var(--ln);font:600 10.5px ' + MONO + ';color:var(--t2);white-space:nowrap;overflow:hidden}.en-sb .r{margin-left:auto}',
    '.en-p{white-space:pre-wrap;overflow-wrap:anywhere;padding:.5px 0}.en-files{flex:1;min-height:0;overflow-y:auto;padding:6px}.en-f{display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:not-allowed;user-select:none}',
    '.en-f:hover{background:var(--pn)}.en-f svg{width:18px;height:18px;flex:none}.en-f b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:600 12.5px ' + MONO + ';color:var(--tx)}.en-f small{font:11px ' + MONO + ';color:var(--t3);white-space:nowrap}',
    '.en-fh{display:flex;align-items:center;gap:10px;padding:6px 10px 8px 38px;border-bottom:1px solid var(--ln);margin-bottom:4px;font:700 10px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#4c5870}.en-fh svg{width:14px;height:14px}',
    '.en-f .cnt{color:#64748b;font-weight:600}',
    '.en-web{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:46px;border-radius:12px;border:1px solid #2a3550;background:linear-gradient(90deg,rgba(56,189,248,.14),rgba(167,139,250,.14) 55%,rgba(249,115,22,.14));color:#e2e8f0;font:800 13.5px system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;transition:transform .1s,opacity .2s}',
    '.en-web:active{transform:scale(.985)}.en-web[disabled]{opacity:.55;cursor:wait}.en-web svg{width:16px;height:16px;color:#38bdf8;flex:none}.en-web small{font:600 11px ' + MONO + ';color:var(--t2);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.en-web{padding:0 12px;white-space:nowrap}',
    '.en-fn{margin:10px;padding:10px 12px;border-radius:10px;background:var(--pn);border:1px solid var(--ln);color:var(--t2);font-size:11.5px;line-height:1.5}'
  ].join('');
  function style() { if (document.getElementById('en-css')) return; var s = document.createElement('style'); s.id = 'en-css'; s.textContent = CSS; document.head.appendChild(s); }

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var clock = function (t) { var d = new Date(t || Date.now()); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  var ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="5.5" width="13" height="13" rx="2.5"/></svg>',
    term: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 4 4-4 4"/><path d="M12 17h7"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    js: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="#f7df1e"/><path d="M8.5 16.6c.4.7.9 1.2 1.8 1.2.9 0 1.4-.4 1.4-2v-5.6h1.8v5.6c0 2.4-1.4 3.5-3.2 3.5-1.7 0-2.7-.9-3.2-2zm6.4-.2c.5.8 1.1 1.4 2.2 1.4.9 0 1.5-.5 1.5-1.1 0-.8-.6-1-1.6-1.5l-.6-.2c-1.6-.7-2.6-1.5-2.6-3.2 0-1.6 1.2-2.8 3.1-2.8 1.4 0 2.3.5 3 1.7l-1.6 1c-.4-.6-.7-.9-1.4-.9-.6 0-1 .4-1 .9 0 .6.4.9 1.3 1.3l.6.2c1.8.8 2.9 1.6 2.9 3.4 0 2-1.6 3-3.6 3-2 0-3.3-1-3.9-2.2z" fill="#111"/></svg>',
    dir: '<svg viewBox="0 0 24 24"><path d="M2.5 6.5A2 2 0 0 1 4.5 4.5h4.6l2 2h8.4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#3b82f6"/><path d="M2.5 9h19v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#60a5fa"/></svg>',
    json: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="#334155"/><path d="M9 7c-1.5 0-2 .8-2 2v1.4c0 .8-.5 1.4-1.3 1.6.8.2 1.3.8 1.3 1.6V15c0 1.2.5 2 2 2m6-10c1.5 0 2 .8 2 2v1.4c0 .8.5 1.4 1.3 1.6-.8.2-1.3.8-1.3 1.6V15c0 1.2-.5 2-2 2" fill="none" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };
  // the EmmyNode mark (a node hexagon); the real logo is used when /img/emmynode/emmynode.png exists
  var MARK = '<svg viewBox="0 0 48 48"><defs><linearGradient id="enG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect width="48" height="48" fill="#0b1220"/><path d="M24 7l14.7 8.5v17L24 41 9.3 32.5v-17z" fill="none" stroke="url(#enG)" stroke-width="3"/><path d="M18 30V18l12 12V18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="7" r="2.4" fill="#22d3ee"/><circle cx="38.7" cy="32.5" r="2.4" fill="#ec4899"/><circle cx="9.3" cy="32.5" r="2.4" fill="#8b5cf6"/></svg>';
  function logoHtml() { return '<div class="en-logo"><img src="/img/emmynode/emmynode.png" alt="" onerror="this.outerHTML=window.EmmyNode.MARK"></div>'; }

  var BANNER = [
    ' ___ __  __ __  __ __   __ _  _  ___  ___  ___ ',
    '| __|  \\/  |  \\/  |\\ \\ / /| \\| |/ _ \\|   \\| __|',
    '| _|| |\\/| | |\\/| | \\ V / | .` | (_) | |) | _| ',
    '|___|_|  |_|_|  |_|  |_|  |_|\\_|\\___/|___/|___|'];
  // lolcat: every character its own colour along a rainbow
  function rainbow() {
    return BANNER.map(function (line, r) {
      var out = ''; for (var c = 0; c < line.length; c++) { var ch = line.charAt(c); out += ch === ' ' ? ' ' : '<span style="color:hsl(' + Math.round((c * 7.5 + r * 14) % 360) + ',95%,63%)">' + esc(ch) + '</span>'; }
      return out;
    }).join('\n');
  }

  var DEPS = [['@whiskeysockets/baileys', '7.0.0-rc12'], ['axios', '1.8.4'], ['express', '4.21.2'], ['mongodb', '6.12.0'], ['sharp', '0.33.5'], ['fluent-ffmpeg', '2.1.3'], ['node-cache', '5.1.2'], ['cheerio', '1.0.0'], ['yt-search', '2.10.4'], ['node-webpmux', '3.2.0']];
  // [icon, name, size, minutes since it changed, items inside (folders)]
  var FILES = [['dir', 'node_modules', '', 2890, 312], ['dir', 'lib', '', 2890, 86], ['dir', 'commands', '', 2890, 241], ['json', 'app.json', '1.4 KB', 2895], ['js', 'config.js', '3.8 KB', 2890], ['js', 'index.js', '14.2 KB', 2890], ['json', 'package-lock.json', '486.3 KB', 2891], ['json', 'package.json', '2.1 KB', 2891]];
  var ago = function (m) { return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' hours ago' : Math.round(m / 1440) + ' days ago'; };

  function mount(el, opt) {
    style();
    var num = String(opt.num || '').replace(/\D/g, ''), alive = true, seq = 0, timer = null, state = 'loading', connectedAt = 0, server = null, lines = 0, firstDone = false, booted = false, errShown = false, pairing = false, typingQ = Promise.resolve(), tab = 'con', upT = null;
    var toast = opt.toast || function (t) { try { console.log(t); } catch (e) {} };
    el.innerHTML = '<div class="en">' +
      '<div class="en-top">' + logoHtml() + '<div class="en-id"><b><span>EmmyNode</span></b><small>node-' + esc(num.slice(-6)) + ' · +' + esc(num) + '</small></div><span class="en-pill" data-pill><i></i>…</span></div>' +
      '<div class="en-pw"><button class="st" data-a="start">' + ICON.play + 'Start</button><button class="rc" data-a="reconnect">' + ICON.redo + 'Reconnect</button><button class="sp" data-a="stop">' + ICON.stop + 'Stop</button></div>' +
      '<div class="en-tabs"><button class="on" data-entab="con">' + ICON.term + 'Console</button><button data-entab="files">' + ICON.folder + 'Files</button></div>' +
      '<div class="en-win"><div class="en-wh"><span data-wi style="flex:none;display:inline-flex">' + ICON.term + '</span><span data-wt>/home/container · console</span><em data-live><i></i>idle</em></div>' +
      '<div class="en-con" data-con><div class="en-bn">' + rainbow() + '</div><div class="en-tag">EmmyNode · bot hosting panel · live console (never saved)</div><div data-out></div><span class="en-cur" data-cur></span></div>' +
      '<div class="en-files" data-files hidden></div>' +
      '<div class="en-sb"><span data-srv>server —</span><span data-n>0 lines</span><span class="r" data-up>up —</span></div></div>' +
      (opt.openWeb ? '<button class="en-web" data-web>' + ICON.ext + 'View server in browser <small>/node/' + esc(num) + '</small></button>' : '') + '</div>';
    var q = function (s) { return el.querySelector(s); }, con = q('[data-con]'), out = q('[data-out]');

    /* ── output ── */
    var near = function () { return con.scrollHeight - con.scrollTop - con.clientHeight < 140; };
    function add(node) { var stick = near(); out.appendChild(node); if (out.children.length > 500) out.removeChild(out.firstChild); if (stick) con.scrollTop = con.scrollHeight; return node; }
    function line(tag, html, t, kcls, mcls) {
      var d = document.createElement('div'); d.className = 'en-l';
      d.innerHTML = '<span class="t">' + clock(t) + '</span>' + (tag ? '<span class="k k-' + kcls + '">' + esc(tag) + '</span>' : '') + '<span class="m' + (mcls ? ' m-' + mcls : '') + '">' + html + '</span>';
      lines++; var n = q('[data-n]'); if (n) n.textContent = lines + ' line' + (lines === 1 ? '' : 's');
      return add(d);
    }
    function raw(html, cls) { var d = document.createElement('div'); d.className = cls || 'en-l'; d.innerHTML = html; return add(d); }
    function prompt(cmd, typed) {   // emmynode@num:~$ cmd (typed, at most 3 seconds)
      var d = raw('<span class="en-pr">emmynode@' + esc(num) + '</span>:<b style="color:#60a5fa">~</b>$ <span></span>', 'en-p'), sp = d.querySelector('span:last-child');
      if (!typed) { sp.textContent = cmd; return Promise.resolve(); }
      var i = 0, step = Math.max(8, Math.min(28, Math.floor(3000 / Math.max(1, cmd.length))));
      return new Promise(function (r) { (function tick() { if (!alive) return r(); i++; sp.textContent = cmd.slice(0, i); if (i < cmd.length) setTimeout(tick, step); else r(); })(); });
    }
    var SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    function spinLine(tag, text, t, kcls, ms, doneText, animate) {   // a loading spinner, then ✓
      var d = line(tag, '', t, kcls), m = d.querySelector('.m');
      if (!animate) { m.innerHTML = '<span class="m-ok">✓</span> ' + (doneText || text); return Promise.resolve(); }
      var i = 0, t0 = Date.now();
      return new Promise(function (r) { (function tick() { if (!alive) return r(); m.innerHTML = '<span style="color:#22d3ee">' + SPIN.charAt(i++ % SPIN.length) + '</span> ' + text; if (Date.now() - t0 < ms) setTimeout(tick, 80); else { m.innerHTML = '<span class="m-ok">✓</span> ' + (doneText || text); r(); } })(); });
    }
    function barLine(tag, label, t, kcls, animate) {
      var d = line(tag, '', t, kcls), m = d.querySelector('.m'), p = animate ? 0 : 100;
      var paint = function () { var b = Math.round(p / 5); m.innerHTML = label + ' <span class="en-bar">' + '█'.repeat(b) + '<u>' + '░'.repeat(20 - b) + '</u></span> ' + p + '%'; };
      paint(); if (!animate) return Promise.resolve();
      return new Promise(function (r) { (function tick() { if (!alive) return r(); p = Math.min(100, p + 6 + Math.round(Math.random() * 10)); paint(); if (p < 100) setTimeout(tick, 55); else r(); })(); });
    }

    /* ── state + buttons ── */
    function setState(s) {
      state = s;
      var pill = q('[data-pill]'), map = { online: ['on', 'Online'], offline: ['off', 'Offline'], stopped: ['off', 'Stopped'], gone: ['off', 'No session'], starting: ['wa', 'Starting'], pairing: ['wa', 'Linking'], stopping: ['wa', 'Stopping'], loading: ['', '…'], old: ['wa', 'Update needed'], unreachable: ['wa', 'Reconnecting'] }[s] || ['', s];
      pill.className = 'en-pill ' + map[0]; pill.innerHTML = '<i></i>' + map[1];
      var busy = s === 'starting' || s === 'stopping' || s === 'pairing' || s === 'loading';
      var b = function (a) { return q('[data-a="' + a + '"]'); };
      b('start').disabled = busy || s === 'online' || s === 'unreachable';
      b('reconnect').disabled = busy || s === 'online' || s === 'gone' || s === 'nowhere' || s === 'unreachable';
      b('stop').disabled = busy || !(s === 'online' || s === 'offline');
      var lv = q('[data-live]'); if (lv) { lv.className = s === 'online' ? 'on' : ''; lv.innerHTML = '<i></i>' + (s === 'online' ? 'live' : s === 'stopped' ? 'stopped' : s === 'gone' ? 'no session' : busy ? 'working' : 'idle'); }
    }
    function upTick() { var e = q('[data-up]'); if (!e) return; if (state === 'online' && connectedAt) { var s = Math.max(0, Math.floor((Date.now() - connectedAt) / 1000)); e.textContent = 'up ' + (s >= 3600 ? Math.floor(s / 3600) + 'h ' : '') + pad(Math.floor(s / 60) % 60) + 'm ' + pad(s % 60) + 's'; } else e.textContent = 'up —'; }
    upT = setInterval(upTick, 1000);

    /* ── the boot: shown once with its animation; after that it is drawn at once (timestamps from the real connect time) ── */
    async function boot(d) {
      var T = d.connectedAt || (d.state === 'online' ? Date.now() : 0), key = 'en_boot_' + num + '_' + (T || 'x'), animate = !LS.get(key) && !!T;
      if (T) LS.set(key, '1');
      var base = T || Date.now();
      await prompt('emmynode start --id ' + num, animate);
      line('SYS', 'EmmyNode daemon v2.4 · container <span class="m-pk">node-' + esc(num.slice(-6)) + '</span>' + (d.server ? ' · server ' + d.server : ''), base - 62000, 'sys');
      await barLine('SYS', 'Pulling image emmyhenz/v4-runtime:latest', base - 60000, 'sys', animate);
      line('NPM', '<span class="m-dim">npm install --omit=dev</span>', base - 49000, 'npm');
      for (var i = 0; i < DEPS.length; i++) await spinLine('NPM', esc(DEPS[i][0]) + '<span class="m-dim">@' + DEPS[i][1] + '</span>', base - 47000 + i * 1600, 'npm', 140 + Math.random() * 160, null, animate);
      line('NPM', '<span class="m-ok">added 312 packages in 18s</span>', base - 30000, 'npm');
      await spinLine('SYS', 'Restoring session from cloud database…', base - 24000, 'sys', 450, 'Session restored', animate);
      await spinLine('SYS', 'Loading commands and plugins…', base - 16000, 'sys', 350, 'Commands loaded', animate);
      if (d.state === 'online' || d.connectedAt) {
        await spinLine('WA', 'Connecting to WhatsApp (multi-device)…', base - 8000, 'wa', 500, 'Handshake complete', animate);
        line('OK', '<b>Bot connected</b> · +' + esc(num), base, 'ok', 'ok');
      } else line('WA', 'Connecting to WhatsApp (multi-device)…', base - 8000, 'wa');
      raw('<div class="en-sep">────────── live logs ──────────</div>', '');
    }

    /* ── live lines ── */
    function kind(m, l) {
      if (l === 'error' || /❌|\berror\b|failed|crash|denied|timed out/i.test(m)) return ['ERR', 'err', 'err'];
      if (/\[NODE/.test(m)) return ['NODE', 'node', /stopped/i.test(m) ? 'warn' : ''];
      if (l === 'warn' || /⚠️|\bwarn|retry|reconnect|closed/i.test(m)) return ['WARN', 'warn', 'warn'];
      if (/command used|\bcmd\b/i.test(m)) return ['CMD', 'cmd', ''];
      if (/✅|✓|connected|online|ready|success/i.test(m)) return ['OK', 'ok', 'ok'];
      return ['LOG', 'log', ''];
    }
    // short lines: no leading emoji, no [number] / [TAG +number] prefix, at most 160 characters
    var clean = function (m) { var s = String(m || '').replace(/^[☀-➿\uD83C-􏰀-\uDFFF️\s]+/, '').replace(/\[[A-Z]+ \+?\d{8,16}\]\s*/, '').replace(/\[\d{8,16}\]\s*/, '').replace(/\s+/g, ' ').trim(); return s.length > 160 ? s.slice(0, 157) + '…' : s; };
    function liveLine(x, typed) {
      var k = kind(x.m, x.l), txt = clean(x.m);
      if (k[0] === 'CMD' && typed) {   // a new command: typed like someone ran it (at most 3 s)
        typingQ = typingQ.then(function () { var d = line(k[0], '', x.t, k[1], k[2]), m = d.querySelector('.m'), i = 0, step = Math.max(6, Math.min(24, Math.floor(3000 / Math.max(1, txt.length)))); return new Promise(function (r) { (function tick() { if (!alive) return r(); i += 2; m.textContent = txt.slice(0, i); if (i < txt.length) setTimeout(tick, step); else r(); })(); }); });
        return;
      }
      typingQ = typingQ.then(function () { line(k[0], esc(txt), x.t, k[1], k[2]); });
    }

    function call(method, path, body) { return opt.call(method, path, body); }
    function poll(first) {
      if (!alive) return;
      clearTimeout(timer);
      call('GET', '/api/bots/' + num + '/terminal?since=' + seq + '&d=' + encodeURIComponent(opt.deviceId || '')).then(function (r) {
        if (!alive) return; var d = r.d || {};
        if (r.status === 403) { alive = false; if (opt.onDenied) opt.onDenied(); else line('ERR', 'This bot is not yours.', Date.now(), 'err', 'err'); return; }
        if (!d.success) { if (!errShown) { errShown = true; line('ERR', esc(d.error || 'Could not read the console'), Date.now(), 'err', 'err'); } setState('unreachable'); return; }
        if (d.server) { server = d.server; q('[data-srv]').textContent = 'server ' + d.server; }
        if (d.connectedAt) connectedAt = d.connectedAt;
        var st = d.state === 'nowhere' ? 'gone' : d.state;
        if (first && !booted) {
          booted = true;
          return boot(d).then(function () {
            if (st === 'gone') { line('ERR', 'No session for +' + esc(num) + ' (it was logged out or deleted). Press <b>Start</b> to deploy it again.', Date.now(), 'err', 'err'); }
            else if (st === 'stopped') line('NODE', 'Bot stopped by user. Press <b>Start</b> or <b>Reconnect</b> to bring it back.', Date.now(), 'node', 'warn');
            else if (st === 'offline') line('WARN', 'The bot is not connected right now. It reconnects by itself; or press <b>Reconnect</b>.', Date.now(), 'warn', 'warn');
            else if (st === 'old') line('WARN', 'This server is not updated yet, so its live output cannot be shown here.', Date.now(), 'warn', 'warn');
            else if (st === 'unreachable') line('WARN', 'The server running this bot did not answer. Retrying…', Date.now(), 'warn', 'warn');
            (d.lines || []).forEach(function (x) { liveLine(x, false); });   // lines already seen: at once, never typed again
            if (st === 'online' && !(d.lines || []).length) line('LOG', 'Waiting for activity. Send a command to your bot (e.g. .menu) to see it here.', Date.now(), 'log', 'dim');
            if (d.seq) seq = d.seq; firstDone = true; if (!pairing) setState(st);
          });
        }
        if (!pairing && !/^(starting|stopping)$/.test(state)) setState(st);
        else if (state === 'starting' && st === 'online') { setState('online'); line('OK', '<b>Bot connected</b> · +' + esc(num), Date.now(), 'ok', 'ok'); }
        else if (state === 'stopping' && st !== 'online') setState(st);
        (d.lines || []).forEach(function (x) { liveLine(x, true); });
        if (d.seq) seq = d.seq;
      }).catch(function () { if (alive && !errShown) { errShown = true; line('ERR', 'Network error. Retrying…', Date.now(), 'err', 'err'); } })
        .then(function () { if (alive) timer = setTimeout(function () { poll(!firstDone); }, pairing ? 2500 : 3000); });
    }

    /* ── Start / Reconnect / Stop ── */
    function power(action) {
      if (action === 'stop') {
        setState('stopping');
        prompt('emmynode stop', true).then(function () {
          return call('POST', '/api/node/' + num + '/power', { action: 'stop', deviceId: opt.deviceId });
        }).then(function (r) {
          var d = r.d || {};
          if (!d.success) { line('ERR', esc(d.error || 'Could not stop it'), Date.now(), 'err', 'err'); setState('online'); return; }
          setState(d.state === 'gone' ? 'gone' : 'stopped');
          line('NODE', '<b>■ Bot stopped by user</b>', Date.now(), 'node', 'warn');
        });
        return;
      }
      if (state === 'gone' || state === 'nowhere') return deploy();
      setState('starting');
      prompt('emmynode ' + action, true).then(function () {
        line('SYS', action === 'reconnect' ? 'Reconnecting to WhatsApp…' : 'Starting the bot…', Date.now(), 'sys');
        return call('POST', '/api/node/' + num + '/power', { action: action, deviceId: opt.deviceId });
      }).then(function (r) {
        var d = r.d || {};
        if (!d.success) { line('ERR', esc(d.error || 'Could not start it'), Date.now(), 'err', 'err'); setState('stopped'); return; }
        if (d.state === 'online') { setState('online'); line('OK', 'Already online.', Date.now(), 'ok', 'ok'); return; }
        if (d.state === 'gone' || d.state === 'pairing') { setState('gone'); return d.state === 'pairing' ? showCode(d) : deploy(); }
        spinLine('WA', 'Connecting to WhatsApp…', Date.now(), 'wa', 2500, 'Connection started, waiting for WhatsApp', true);
        var t0 = Date.now(); (function chk() { if (!alive || state !== 'starting') return; if (Date.now() - t0 > 90000) { line('WARN', 'It is taking long. The bot keeps trying by itself.', Date.now(), 'warn', 'warn'); setState('offline'); return; } setTimeout(chk, 3000); })();
      });
    }
    // the login is gone: a new link (pairing code), shown here, then wait for it
    function deploy() {
      pairing = true; setState('pairing');
      prompt('emmynode deploy +' + num, true).then(function () {
        line('NODE', '<b>Deploying +' + esc(num) + '</b>', Date.now(), 'node');
        var req = call('POST', '/api/node/' + num + '/power', { action: 'start', deviceId: opt.deviceId });
        return spinLine('SYS', 'Allocating a server…', Date.now(), 'sys', 900, 'Server allocated', true)
          .then(function () { return spinLine('SYS', 'Preparing container…', Date.now(), 'sys', 700, 'Container ready', true); })
          .then(function () { return spinLine('WA', 'Requesting a pairing code from WhatsApp…', Date.now(), 'wa', 600, 'Pairing code received', true).then(function () { return req; }); });
      }).then(function (r) {
        var d = r.d || {};
        if (d.success && d.state === 'pairing' && d.pairingCode) return showCode(d);
        if (d.success && d.state !== 'gone') { pairing = false; setState(d.state === 'online' ? 'online' : 'starting'); return; }
        pairing = false; setState('gone');
        line('ERR', esc(d.error || 'Could not deploy it right now.') + ' Click <b>Start</b> again.', Date.now(), 'err', 'err');
      }).catch(function () { pairing = false; setState('gone'); line('ERR', 'Network error. Click <b>Start</b> again.', Date.now(), 'err', 'err'); });
    }
    function showCode(d) {
      pairing = true; setState('pairing');
      var code = String(d.pairingCode || '').replace(/[^A-Z0-9]/gi, '').toUpperCase(), shown = code.length === 8 ? code.slice(0, 4) + '-' + code.slice(4) : code;
      var box = raw('<div class="en-code"><small>Pairing code' + (d.server ? ' · server ' + esc(d.server) : '') + '</small><b class="cd">' + esc(shown) + '</b><button data-copy>Copy code</button><p>WhatsApp → Linked devices → Link a device → <b>Link with phone number instead</b> → enter this code.</p></div>', '');
      box.querySelector('[data-copy]').onclick = function () {
        var ok = function () { toast('Code copied'); box.querySelector('[data-copy]').textContent = 'Copied ✓'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, function () {}); else { var ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
      };
      var wl = line('WA', '', Date.now(), 'wa'), m = wl.querySelector('.m'), i = 0, t0 = Date.now();
      (function tick() {
        if (!alive) return;
        if (state === 'online') { pairing = false; m.innerHTML = '<span class="m-ok">✓ Linked</span>'; line('OK', '<b>Bot connected</b> · +' + esc(num) + ' is online', Date.now(), 'ok', 'ok'); return; }
        if (Date.now() - t0 > 180000) { pairing = false; setState('gone'); m.innerHTML = '<span class="m-err">✗ Link timed out.</span> Click <b>Start</b> again.'; return; }
        m.innerHTML = '<span style="color:#22d3ee">' + SPIN.charAt(i++ % SPIN.length) + '</span> Waiting for link… <span class="m-dim">' + Math.max(0, 180 - Math.floor((Date.now() - t0) / 1000)) + 's</span>';
        setTimeout(tick, 120);
      })();
      // the console poll tells when it is online
      (function watch() {
        if (!alive || !pairing) return;
        call('GET', '/api/bots/' + num + '/terminal?since=' + seq + '&d=' + encodeURIComponent(opt.deviceId || '')).then(function (r) { var dd = r.d || {}; if (dd.success && dd.state === 'online') { connectedAt = dd.connectedAt || Date.now(); if (dd.server) q('[data-srv]').textContent = 'server ' + dd.server; setState('online'); } }).catch(function () {}).then(function () { if (pairing) setTimeout(watch, 3000); });
      })();
    }
    [].forEach.call(el.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { if (!b.disabled) power(b.getAttribute('data-a')); }; });

    /* ── Files (shown, not openable) ── */
    var files = q('[data-files]');
    files.innerHTML = '<div class="en-fh"><span>Name</span><span style="margin-left:auto">Size · Modified</span><span style="width:13px"></span></div>' + FILES.map(function (f) {
      return '<div class="en-f" data-file>' + (ICON[f[0]] || ICON.js) + '<b>' + f[1] + (f[4] ? ' <span class="cnt">(' + f[4] + ')</span>' : '') + '</b><small>' + (f[2] ? f[2] + ' · ' : '') + ago(f[3]) + '</small>' + ICON.lock.replace('<svg', '<svg style="width:13px;height:13px;color:#4c5870;flex:none"') + '</div>';
    }).join('') + '<div class="en-fn">These files are managed by EmmyNode and update with every bot update. They are read-only.</div>';
    [].forEach.call(files.querySelectorAll('[data-file]'), function (f) { f.onclick = function () { toast('Read-only: EmmyNode manages these files'); }; });
    [].forEach.call(el.querySelectorAll('[data-entab]'), function (b) {
      b.onclick = function () {
        tab = b.getAttribute('data-entab');
        [].forEach.call(el.querySelectorAll('[data-entab]'), function (x) { x.classList.toggle('on', x === b); });
        con.hidden = tab !== 'con'; files.hidden = tab !== 'files';
        q('[data-wt]').textContent = tab === 'con' ? '/home/container · console' : '/home/container';
        q('[data-wi]').innerHTML = tab === 'con' ? ICON.term : ICON.folder;
      };
    });

    /* ── View server in browser (app): /node/<number> signs in by itself with a one-time key ── */
    var web = q('[data-web]');
    if (web) {
      // the link is fetched ahead, so the tap opens the browser at once (a browser opened after a wait can be blocked)
      var link = null, linkAt = 0;
      var fetchLink = function () { return opt.openWeb().then(function (u) { if (u) { link = u; linkAt = Date.now(); } return u; }, function () { return null; }); };
      fetchLink();
      var refresh = setInterval(function () { if (!alive) return clearInterval(refresh); if (!document.hidden) fetchLink(); }, 4 * 60000);
      web.onclick = function () {
        if (link && Date.now() - linkAt < 4.5 * 60000) { var u = link; link = null; opt.openUrl(u); setTimeout(fetchLink, 800); return; }   // a key works once: get the next one
        web.disabled = true;
        fetchLink().then(function (u) { web.disabled = false; if (u) { link = null; opt.openUrl(u); setTimeout(fetchLink, 800); } else toast('Could not open it right now. Try again.'); });
      };
    }

    setState('loading');
    poll(true);
    return { destroy: function () { alive = false; clearTimeout(timer); clearInterval(upT); } };
  }

  window.EmmyNode = { mount: mount, MARK: MARK, logoHtml: logoHtml, rainbow: rainbow, style: style };
})();
