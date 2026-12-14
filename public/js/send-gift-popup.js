  // ---------- gift panel ----------
  function openPanel(o) {
    o = o || {};
    if (!token()) { toast('Sign in to send gifts', 'er'); signIn(); return; }
    var mine = me(), ctx = o.context || 'direct', needTo = ctx !== 'announcement' && !o.to;
    load().then(function (list) {
      if (!list || !list.length) return toast('Gifts are not available right now', 'er');
      var sel = list[0], count = 1, picked = '';
      var s = sheet(
        '<div class="ehg-hd"><span style="font-size:24px">🎁</span><b>Send a gift<small>' + (o.to ? 'to @' + esc(o.to) : ctx === 'announcement' ? 'to the admin who posted this' : 'pick who it\'s for') + '</small></b><button class="ehg-x" aria-label="Close">×</button></div>' +
        (needTo ? '<div class="ehg-tow"><input class="ehg-to" placeholder="Search a name or @username" autocapitalize="off" autocomplete="off" spellcheck="false" enterkeyhint="search"><div class="ehg-sug" hidden></div></div>' : '') +
        '<div class="ehg-grid">' + list.map(function (g) { return '<button class="ehg-g" data-id="' + esc(g.id) + '"><img src="' + esc(g.thumb) + '" alt="" loading="lazy"><span>' + esc(g.name) + '</span><i><span class="ehc"></span> ' + fmt(g.price) + '</i></button>'; }).join('') + '</div>' +
        '<div class="ehg-ft"><div class="ehg-bal">Balance<br><b><span class="ehc"></span> <span data-bal>' + fmt(mine && mine.coins) + '</span></b></div>' +
        '<div class="ehg-cnt"><button data-m aria-label="Fewer">−</button><span data-c>1</span><button data-p aria-label="More">+</button></div>' +
        '<button class="ehg-send" data-send>Send</button></div><div class="ehg-err" data-err hidden></div><div class="ehg-note" data-note></div>');
      var el = s.el;
      function paint() {
        [].forEach.call(el.querySelectorAll('.ehg-g'), function (b) { b.classList.toggle('on', b.getAttribute('data-id') === sel.id); });
        var total = sel.price * count, f = FEE * count;
        el.querySelector('[data-c]').textContent = count;
        el.querySelector('[data-send]').innerHTML = 'Send · <span class="ehc"></span> ' + fmt(total);
        el.querySelector('[data-note]').textContent = ctx === 'announcement' ? 'Your gift goes to this post' + (o.postNo ? ' (#' + o.postNo + ')' : '') + ' and counts on its Top gifters board'
          : (o.to ? 'They get ' : 'The receiver gets ') + fmt(total - f) + ' coin' + (total - f === 1 ? '' : 's') + ' · ' + f + ' coin' + (f === 1 ? '' : 's') + ' fee (1 per gift)';
        var bal = (me() || {}).coins, short = typeof bal === 'number' && bal < total;
        if (short) err('Not enough coins — this needs ' + fmt(total) + ', you have ' + fmt(bal) + '.', true); else err('');
      }
      // a message inside the panel (above everything, so it is never hidden behind the panel or shown only after closing)
      function err(msg, needCoins) {
        var box = el.querySelector('[data-err]'); if (!box) return;
        if (!msg) { box.hidden = true; box.innerHTML = ''; return; }
        box.hidden = false;
        box.innerHTML = '<span>' + esc(msg) + '</span>' + (needCoins ? '<button type="button" data-buy>Get coins</button>' : '');
        var bb = box.querySelector('[data-buy]'); if (bb) bb.onclick = function () { s.close(); buyCoins(); };
      }
      [].forEach.call(el.querySelectorAll('.ehg-g'), function (b) { b.onclick = function () { sel = get(b.getAttribute('data-id')) || sel; paint(); }; });
      el.querySelector('[data-m]').onclick = function () { count = Math.max(1, count - 1); paint(); };
      el.querySelector('[data-p]').onclick = function () { count = Math.min(99, count + 1); paint(); };
      var sendBtn = el.querySelector('[data-send]');
      sendBtn.onclick = function () {
        var to = o.to || picked || (el.querySelector('.ehg-to') ? el.querySelector('.ehg-to').value.trim().replace(/^@/, '') : '');
        if (needTo && !to) { err('Type who the gift is for'); var ti = el.querySelector('.ehg-to'); if (ti) ti.focus(); return; }
        sendBtn.disabled = true; sendBtn.textContent = 'Sending…';
        api('/api/gifts/give', { method: 'POST', body: { giftId: sel.id, count: count, context: ctx, to: to || undefined, postId: o.postId || undefined } }).then(function (d) {
          if (!d || !d.success) {
            sendBtn.disabled = false; paint();
            if (d && typeof d.balance === 'number') setBalance(d.balance);
            return err((d && d.error) || 'Gift failed — try again', !!(d && d.need));
          }
          setBalance(d.balance);
          markPlayed(d.event.id);
          s.close();
          play(sel, { count: count, caption: 'You sent ' + sel.name + ' to ' + toWhom(d.event) });
          toast('🎁 ' + sel.name + (count > 1 ? ' ×' + count : '') + ' sent to ' + toWhom(d.event), 'ok');
          if (o.onSent) try { o.onSent(d.event, d.balance); } catch (e) {}
        });
      };
      paint();
      var inp = el.querySelector('.ehg-to'); if (inp) { setTimeout(function () { inp.focus(); }, 250); people(inp, el.querySelector('.ehg-sug'), function (u) { picked = u ? u.username : ''; }); }
    });
  }

