  // ---------- avatar decorations (bought with coins in the profile, worn around the picture everywhere) ----------
  // Each one is a picture in /decor (site/lib/decor.js has the list), animated everywhere: <id>.png is the full one for big
  // pictures (profile, the picker's preview), <id>-a.png a light 96px animated copy (APNG: shows right on every phone; animated WebP got painted white on some) for small ones (chat, lists, search),
  // <id>.webp a still (only for people who turned animations off in their phone). Same file = downloaded and decoded once,
  // however many times it is on the page. The picture is 1.2x the avatar, centred on it (the avatar sits in its middle).
  var DV = 1, BIGOK = {};
  // how big each decoration is drawn compared with the picture: rings start just outside the photo's edge
  // (measured from each animation; the ones made to play over the face keep doing that)
  var DSC = { arbor: 1.38, blades: 1.35, blueberry: 1.45, catears: 1.22, embers: 1.4, energy: 1.5, frycook: 1.4, ghosts: 1.55, glitch: 1.62, gyro: 1.55,
    imagine: 1.42, implant: 1.42, lantern: 1.45, leer: 1.5, poison: 1.7, saw: 1.68, stardust: 1.7, thorns: 1.47, unicorn: 1.4, water: 1.47,
    a_hint_of_clove: 1.2, air: 1.25, angry: 1.3, autumn_crown: 1.3, balance: 1.2, bloodthirsty: 1.25, bloodthirsty_gold: 1.25, butterflies: 1.3, chewbert: 1.2, chillet: 1.25, chromawave: 1.32, chrysanthemums_twilight: 1.5, chun_li: 1.35, confetti_ice: 1.45, dancing_fairies: 1.3, deaths_edge: 1.5, depresso: 1.3, dice_violet: 1.5, dismay: 1.2, donut: 1.25, doodling: 1.3, dusk_and_dawn: 1.45, earth: 1.5, eldritch_ring: 1.47, faces_of_the_moon: 1.32, fairy_sprites: 1.45, fire: 1.2, flaming_sword: 1.5, frag_out: 1.65, fried_egg: 1.25, hood_crimson: 1.25, hood_dark: 1.25, hugh_the_rainbow: 1.3, in_love: 1.25, in_tears: 1.2, ki_energy: 1.35, koi_pond: 1.2, mermaid_serenade: 1.42, midnight_sorceress: 1.3, new_year: 1.3, pancakes: 1.3, sakura_ink: 1.47, selyne: 1.25, snowglobe: 1.25, solar_orbit: 1.55, soul_leaving_body: 1.3, victory_crown: 1.3, winkle: 1.2, yoru_dimensional_drift: 1.35 };
  function dStyle(id) { var k = DSC[id] || 1.2, o = ((k - 1) / 2 * 100).toFixed(1) + '%', w = (k * 100).toFixed(1) + '%'; return 'left:-' + o + ';top:-' + o + ';width:' + w + ';height:' + w; }
  function isDeco(id) { return /^[a-z0-9_]{2,32}$/.test(String(id || '')) && id !== 'none'; }
  var RMOTION = false; try { RMOTION = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function decoHtml(id, big) {
    if (!isDeco(id)) return '';
    return '<img src="/decor/' + id + (RMOTION ? '.webp' : big ? '.png' : '-a.png') + '?v=' + DV + '" alt="" decoding="async" loading="lazy" draggable="false" onerror="this.style.display=\'none\'">';
  }
  // the decoration layer on one avatar box (the box holds the round picture)
  function wearDeco(el, id, big) {
    if (!el) return;
    var want = isDeco(id) ? id + (big ? '+' : '') : '';
    if ((el.getAttribute('data-ehd') || '') === want && (!want || el.querySelector(':scope > .ehd'))) return;   // the picture was redrawn (new photo): put it back
    var old = el.querySelector(':scope > .ehd'); if (old) old.parentNode.removeChild(old);
    if (!want) { el.removeAttribute('data-ehd'); el.classList.remove('ehd-on'); return; }
    el.setAttribute('data-ehd', want); el.classList.add('ehd-on');
    var s = document.createElement('span');
    s.className = 'ehd'; s.style.cssText = dStyle(id);
    if (big && !RMOTION && !BIGOK[id]) {
      s.innerHTML = decoHtml(id, false);
      var hi = new Image(), im = s.firstChild;
      hi.onload = function () { BIGOK[id] = 1; if (im && im.isConnected) im.src = hi.src; };
      hi.src = '/decor/' + id + '.png?v=' + DV;
    } else s.innerHTML = decoHtml(id, big);
    el.insertBefore(s, el.firstChild ? el.firstChild.nextSibling : null);
  }
  var DEC = { u: {}, i: {}, at: 0 }, decBusy = false;
  // the list from last time, so decorations are on the pictures from the first moment (the fresh list is asked for right after)
  try { var _dm = JSON.parse(localStorage.getItem('eh_decmap') || 'null'); if (_dm && _dm.u && _dm.i) DEC = { u: _dm.u, i: _dm.i, v: _dm.v || '', at: Date.now() }; } catch (e) {}
  function loadDecor() {
    if (decBusy) return Promise.resolve(); decBusy = true;
    return api('/api/decor/map' + (DEC.v ? '?v=' + DEC.v : '')).then(function (d) {
      if (!d || !d.success) return;
      if (d.same) { DEC.at = Date.now(); return; }   // nobody changed anything
      DEC = { u: d.u || {}, i: d.i || {}, v: d.v || '', at: Date.now() }; decorate(true); try { refreshProfileDecor(); } catch (e) {}
      try { localStorage.setItem('eh_decmap', JSON.stringify({ u: DEC.u, i: DEC.i, v: DEC.v })); } catch (e) {}   // the next time the app opens, decorations show at once
    }).catch(function () {}).then(function () { decBusy = false; });
  }
  function decorOf(el) {
    var u = el.getAttribute('data-ehu') || el.getAttribute('data-u');
    if (u && DEC.u[String(u).toLowerCase()]) return DEC.u[String(u).toLowerCase()];
    var im = el.tagName === 'IMG' ? el : el.querySelector('img[src*="/api/avatar/"]');
    var m = im && /\/api\/avatar\/([a-f0-9]{24})/i.exec(im.getAttribute('src') || '');
    return (m && DEC.i[m[1]]) || '';
  }
  // profile pictures (.pf-av / .av-wrap with data-ehg-user near it) wear the person's decoration, animated
  function refreshProfileDecor() {
    [].forEach.call(document.querySelectorAll('[data-ehg-user]'), function (h) {
      var un = String(h.getAttribute('data-ehg-user') || '').toLowerCase(), av = null;
      for (var n = h, i = 0; n && i < 6 && !av; n = n.parentNode, i++) av = n.querySelector ? n.querySelector('.pf-av, .av-wrap') : null;
      if (!av) return;
      av.setAttribute('data-ehp', '1');
      wearDeco(av, DEC.u[un] || '', true);
      [].forEach.call(av.querySelectorAll('[data-ehd]'), function (x) { wearDeco(x, '', false); });
    });
  }

  // the picker's icons (drawn, so they look the same on the site and in the app)
  var DI = {
    lock: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9zm3 4a2 2 0 0 1 1 3.7V19h-2v-1.3A2 2 0 0 1 12 14z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10.5l-6.3 2.2L12 19l-2.2-6.3L3.5 10.5l6.3-2.2zM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    coin: '<span class="ehc"></span>',
  };
  function coins(n) { return n + ' coin' + (n === 1 ? '' : 's'); }
  // the picker: your picture wearing the one you tapped (animated) on top, the collection below
  function openDecor(first) {
    var mine = me();
    if (!mine || !token()) { toast('Sign in to use decorations', 'er'); return signIn && signIn(); }
    var photo = mine.photo || (mine._id ? '/api/avatar/' + mine._id : '');
    var pic = function () { return photo ? '<img src="' + esc(photo) + '" alt="">' : '<b>' + esc(String(mine.username || '?').charAt(0).toUpperCase()) + '</b>'; };
    var s = sheet('<div class="ehg-hd"><b>Avatar decorations<small>Make your picture stand out everywhere</small></b><button class="ehg-x" aria-label="Close">×</button></div><div class="ehd-pick"><div class="ehd-load">Loading…</div></div>', {});
    var box = s.el.querySelector('.ehd-pick');
    var state = null, sel = typeof first === 'string' && first ? first : null, busy = false, filter = 'all';
    function owned() { return (state.mine && state.mine.owned) || []; }
    function wearing() { return (state.mine && state.mine.wearing) || 'none'; }
    function item(id) { return state.list.filter(function (x) { return x.id === id; })[0]; }
    function paintStage() {
      var st = box.querySelector('.ehd-stage'); if (!st) return;
      var it = item(sel), have = owned().indexOf(sel) >= 0, on = wearing() === sel, chip, btn, dis = false, cls = '';
      if (sel === 'none') { chip = '<span class="ehd-chip">Just your picture</span>'; if (wearing() === 'none') { btn = 'Not wearing one'; dis = true; } else btn = 'Take it off'; }
      else if (on) { chip = '<span class="ehd-chip on">' + DI.check + ' Wearing now</span>'; btn = DI.check + ' Wearing'; dis = true; }
      else if (have) { chip = '<span class="ehd-chip ow">' + DI.check + ' Yours</span>'; btn = DI.spark + ' Wear it'; }
      else { chip = '<span class="ehd-chip lk">' + DI.lock + ' Locked</span>'; btn = DI.lock + ' Unlock · ' + DI.coin + ' ' + it.price; cls = ' buy'; }
      st.innerHTML = '<div class="ehd-stv"><span class="ehd-av ehd-on">' + pic() + (sel !== 'none' ? '<span class="ehd" style="' + dStyle(sel) + '">' + decoHtml(sel, true) + '</span>' : '') + '</span></div>' +
        '<div class="ehd-info"><b>' + esc(sel === 'none' ? 'No decoration' : it.name) + '</b>' + chip + '<button type="button" class="ehd-go' + cls + '"' + (dis || busy ? ' disabled' : '') + '>' + (busy ? 'Please wait…' : btn) + '</button></div>';
      var go = st.querySelector('.ehd-go'); if (go && !dis) go.onclick = function () { act(sel); };
      [].forEach.call(box.querySelectorAll('.ehd-t'), function (t) { t.classList.toggle('sel', t.getAttribute('data-id') === sel); });
    }
    function tile(id, name, lock, on, have, price) {
      var tag = on ? DI.check + ' Wearing' : id === 'none' ? 'Plain' : have ? 'Owned' : DI.coin + ' ' + coins(price);
      return '<button type="button" class="ehd-t' + (on ? ' on' : '') + (lock ? ' lock' : '') + (id === sel ? ' sel' : '') + '" data-id="' + esc(id) + '">' + (lock ? '<span class="ehd-lk">' + DI.lock + '</span>' : '') +
        '<span class="ehd-tv"><span class="ehd-av ehd-on">' + pic() + (id !== 'none' ? '<span class="ehd" style="' + dStyle(id) + '">' + decoHtml(id, false) + '</span>' : '') + '</span></span>' +
        '<span class="ehd-tn">' + esc(name) + '</span><span class="ehd-tp">' + tag + '</span></button>';
    }
    function paint() {
      var own = owned(), w = wearing();
      if (sel && sel !== 'none' && !item(sel)) sel = null;   // a decoration that is no longer in the collection
      if (!sel) sel = w !== 'none' ? w : (state.list[0] && state.list[0].id) || 'none';
      var shown = state.list.filter(function (it) { return filter === 'all' || own.indexOf(it.id) >= 0; });
      var g = tile('none', 'None', false, w === 'none', true, 0) + shown.map(function (it) { var have = own.indexOf(it.id) >= 0; return tile(it.id, it.name, !have, w === it.id, have, it.price); }).join('');
      if (filter === 'mine' && !shown.length) g += '<div class="ehd-empty">You have not unlocked any yet. Tap one in <b>All</b> to unlock it for ' + coins(1) + '.</div>';
      box.innerHTML = '<div class="ehd-stage"></div>' +
        '<div class="ehd-bar"><div class="ehd-tabs"><button type="button" data-f="all"' + (filter === 'all' ? ' class="on"' : '') + '>All<i>' + state.list.length + '</i></button><button type="button" data-f="mine"' + (filter === 'mine' ? ' class="on"' : '') + '>Owned<i>' + own.length + '</i></button></div>' +
        '<span class="ehd-bal" title="Your coins">' + DI.coin + fmt(state.mine ? state.mine.coins : 0) + '</span></div>' +
        '<div class="ehd-grid">' + g + '</div>';
      [].forEach.call(box.querySelectorAll('.ehd-t'), function (b) { b.onclick = function () { sel = b.getAttribute('data-id'); paintStage(); }; });
      [].forEach.call(box.querySelectorAll('.ehd-tabs button'), function (b) { b.onclick = function () { filter = b.getAttribute('data-f'); paint(); }; });
      paintStage();
    }
    function done(id) {
      state.mine.wearing = id; paint();
      var un = String(mine.username || '').toLowerCase();
      if (un) { if (id === 'none') delete DEC.u[un]; else DEC.u[un] = id; }
      if (mine._id) { if (id === 'none') delete DEC.i[mine._id]; else DEC.i[mine._id] = id; }
      [].forEach.call(document.querySelectorAll('[data-ehd]'), function (el) { if (!el.closest('.ehg-ov,.ehg-app')) el.removeAttribute('data-ehd'); });
      decorate(true); refreshProfileDecor();
    }
    function act(id) {
      if (busy) return;
      if (id === 'none' || owned().indexOf(id) >= 0) {
        busy = true; paintStage();
        api('/api/decor/wear', { method: 'POST', body: { id: id } }).then(function (r) {
          busy = false;
          if (!r || !r.success) { paintStage(); return toast((r && r.error) || 'Could not change it', 'er'); }
          done(r.wearing); toast(id === 'none' ? 'Decoration taken off' : 'Decoration on ✓', 'ok');
        });
        return;
      }
      var it = item(id); if (!it) return;
      if ((state.mine.coins || 0) < it.price) { toast('You need ' + coins(it.price) + ' to unlock ' + it.name + '. Buy coins first.', 'er'); return buyCoins(); }
      busy = true; paintStage();
      api('/api/decor/buy', { method: 'POST', body: { id: id } }).then(function (r) {
        busy = false;
        if (!r || !r.success) { paintStage(); toast((r && r.error) || 'Could not unlock it', 'er'); if (r && r.need) buyCoins(); return; }
        if (Array.isArray(r.owned)) state.mine.owned = r.owned; else if (owned().indexOf(id) < 0) state.mine.owned = owned().concat(id);
        if (r.coins != null) { state.mine.coins = r.coins; setBalance(r.coins); }
        done(r.wearing || id); toast(it.name + ' unlocked ✓', 'ok');
      });
    }
    api('/api/decor').then(function (d) {
      if (!d || !d.success) { box.innerHTML = '<div class="ehd-load">Could not load the decorations. Try again.</div>'; return; }
      state = d; if (!state.mine) state.mine = { owned: [], wearing: 'none', coins: 0 };
      if (!Array.isArray(state.mine.owned)) state.mine.owned = [];
      paint();
    });
  }
