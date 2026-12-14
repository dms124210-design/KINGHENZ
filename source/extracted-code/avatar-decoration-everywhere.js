  function wrapImg(img, w, h, margin) {
    var b = document.createElement('span');
    b.className = 'ehd-w';
    b.style.cssText = 'position:relative;display:inline-block;flex:none;vertical-align:middle;width:' + w + 'px;height:' + h + 'px;margin:' + (margin || '0');
    img.parentNode.insertBefore(b, img); b.appendChild(img); img.style.margin = '0';
    return b;
  }
  function decorate(now) {
    if (!now) { clearTimeout(decT); decT = setTimeout(function () { decorate(true); }, 50); return; }
    if (!RANK.at && !DEC.at) return;
    css();
    try { refreshProfileDecor(); } catch (e) {}   // profile pictures first, at their own size (never a small one inside first)
    var cands = document.querySelectorAll('[data-ehu],[data-u],img[src*="/api/avatar/"],.ehg-fr,.ehd-on'), jobs = [], stars = [];
    if (RANK.at) [].forEach.call(document.querySelectorAll('.ehg-st[data-ehs]'), function (el) {   // the star after a name
      var r = RANK.un[String(el.getAttribute('data-ehs')).toLowerCase()] || 0;
      if (r !== +(el.getAttribute('data-ehr') || 0)) stars.push([el, r]);
    });
    // 1) READ only (attributes and sizes): the page is laid out once, not once per picture (that froze long chats on phones)
    [].forEach.call(cands, function (el) {
      var img = null;
      if (el.tagName === 'IMG') {
        var par = el.parentNode; if (!par || par.nodeType !== 1) return;
        if (isAvBox(par)) el = par;
        else {
          if (!DEC.at || el.closest(DSKIP) || !decorOf(el)) return;
          var pw = par.offsetWidth, iw = el.offsetWidth;
          if (pw && Math.abs(pw - iw) <= 4 && Math.abs(par.offsetHeight - pw) <= 4 && pw <= 200) el = par;   // the picture fills a round box of its own: that box wears it
          else img = el;   // a bare round picture (gift search, leaderboard rows…): it gets a box
        }
      } else if (!isAvBox(el)) return;
      var j = { el: el, img: img };
      if (DEC.at && !el.closest(DSKIP) && !el.closest('[data-ehp]') && !(el.parentElement && el.parentElement.closest('[data-ehd]'))) {
        var dk = decorOf(el), curK = img ? '' : (el.getAttribute('data-ehd') || '');
        if (dk || curK) {
          var same = curK && curK.replace('+', '') === dk && el.querySelector(':scope > .ehd');
          if (!same) {
            j.deco = true; j.dk = dk;
            if (dk) { j.w = el.offsetWidth; if (img) { j.h = el.offsetHeight; j.mg = getComputedStyle(el).margin; } }
          }
        }
      }
      if (!img && !el.closest('.pf-av,.av-wrap,.ehg-ov,.ehg-app,.ehg-rc,.ehg-board,#eh-gift-layer')) {   // leaderboard marks: profile pictures have the big one; the gift sheets show places already
        var rank = rankOf(el), cur = +(el.getAttribute('data-ehr') || 0);
        if (rank !== cur) { j.rk = true; j.rank = rank; if (rank) j.rw = j.w != null ? j.w : el.offsetWidth; }
      }
      if (j.deco || j.rk) jobs.push(j);
    });
    // 2) WRITE
    stars.forEach(function (x) {
      var el = x[0], r = x[1];
      el.setAttribute('data-ehr', r);
      el.innerHTML = r ? starHtml(r) : '';
      el.style.display = r ? '' : 'none';
      el.title = r ? 'No.' + r + ' gifter' : '';
    });
    jobs.forEach(function (j) {
      var el = j.el;
      if (j.deco) {
        if (j.img) { if (!j.w || j.w > 200 || Math.abs(j.w - j.h) > 4) return; el = wrapImg(j.img, j.w, j.h, j.mg); }
        if (!j.dk) wearDeco(el, '', false); else if (j.w) wearDeco(el, j.dk, j.w >= 64);   // width 0 = hidden right now: done when it shows
      }
      if (!j.rk) return;
      var old = el.querySelector(':scope > .ehg-frame'); if (old) old.parentNode.removeChild(old);
      el.classList.toggle('ehg-fr', !!j.rank);
      if (!j.rank) { el.removeAttribute('data-ehr'); return; }
      var w = j.rw; if (!w) return;
      el.setAttribute('data-ehr', j.rank);
      var f = document.createElement('span');
      f.className = 'ehg-frame ' + (w >= 64 ? 'big' : 'sm') + ' r' + j.rank;
      f.title = 'No.' + j.rank + ' gifter';
      f.innerHTML = frameSvg(j.rank);
      el.appendChild(f);
    });
  }
