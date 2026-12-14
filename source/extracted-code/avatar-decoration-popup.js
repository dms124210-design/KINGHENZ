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
