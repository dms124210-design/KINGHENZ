/* Terminal button on a bot (app): the bot's EmmyNode panel (Console / Files, Start / Reconnect / Stop).
   The panel itself is /js/emmynode.js (the web page /node/<number> uses the same one). */
(function () {
  var EH = window.EH;
  var CSS = 'body[data-scr=term] .scr .body{background:#070a10;padding:10px 10px calc(var(--sab) + 16px)}';
  function style() { if (document.getElementById('trm-css3')) return; var s = document.createElement('style'); s.id = 'trm-css3'; s.textContent = CSS; document.head.appendChild(s); }
  function need() {   // the panel script: loaded once (app.html has it; this is a fallback)
    if (window.EmmyNode) return Promise.resolve();
    return new Promise(function (ok) { var s = document.createElement('script'); s.src = '/js/emmynode.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  }
  EH.screen('term', { mount: function (scr, num) {
    style(); num = String(num || '').replace(/\D/g, '');
    var f = EH.frame(scr, { bar: 'push', title: 'EmmyNode', sub: '+' + num }), panel = null, alive = true;
    f.body.innerHTML = '<div style="padding:30px;text-align:center;color:#8592a8;font-size:13px">Opening EmmyNode…</div>';
    need().then(function () {
      if (!alive || !window.EmmyNode) return;
      panel = window.EmmyNode.mount(f.body, {
        num: num,
        deviceId: EH.devId ? EH.devId() : '',
        toast: function (t) { EH.toast(t, 'ok'); },
        // "View server in browser": a one-time link to /node/<number> that signs in by itself
        openWeb: function () { return EH.api('/api/node/' + num + '/open-link', { method: 'POST', body: { deviceId: EH.devId ? EH.devId() : '' } }).then(function (r) { return r && r.d && r.d.success ? location.origin + r.d.url : null; }); },
        openUrl: function (u) { if (EH.openUrl) EH.openUrl(u); else window.open(u, '_blank'); },
        call: function (method, path, body) { return EH.api(path, { method: method, body: body, timeout: /\/power$/.test(path) ? 70000 : 15000 }); }   // Start can wait for a pairing code
      });
    });
    return { destroy: function () { alive = false; if (panel) panel.destroy(); } };
  } });
})();
