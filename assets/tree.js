/* Shared engine for the course trees in docs/ (generalised from index.html, which keeps its own copy
   so that its old #nX links never change).

   A page sets window.TREE before loading this file:
     TREE.data      the root node
     TREE.mainDepth how deep «الفروع الرئيسة» opens (default 1: the root's children are shown)
     TREE.openAll   open every branch on load (default true)

   Node fields:
     t      label (required)
     id     stable id used in share links (#id or #id.2 for the third form); required, unique
     k      'root' | 'sub' | 'cat' to force a colour; otherwise 'grp' or 'leaf' by shape
     d      definition, shown in the path panel when the node is selected
     forms  list of verb forms shown as chips ('|' draws a divider)
     cols   columns for the chips (default 3, or 1 for a single form)
     note   short line shown under the chips
     tag    'in' | 'out' | 'used' | 'unused': a label on the node (يدخل / لا يدخل في علم الصرف، مستعمل، مهمل)
   In t, forms and note, [x] colours x as an added letter (teal) and {x} as حرف الإلحاق (orange),
   as the PDF does; search ignores the brackets.
     kids   child nodes
*/
(function () {
  var CFG = window.TREE || {};
  var SEP = '|';
  var DATA = CFG.data;

  var all = [], byId = {};
  var selected = null, selChip = null;
  var focusMode = true;
  var tree = document.getElementById('tree');
  var mq = window.matchMedia('(max-width: 900px)');

  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u065F\u0670\u0640\[\]{}]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function ar(n) { return n.toLocaleString('ar-EG'); }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  /* fill el with s, turning [x] and {x} into coloured spans */
  function rich(el, s) {
    var re = /\[([^\]]*)\]|\{([^}]*)\}/g, last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) el.appendChild(document.createTextNode(s.slice(last, m.index)));
      el.appendChild(mk('span', m[1] != null ? 'zy' : 'lh', m[1] != null ? m[1] : m[2]));
      last = re.lastIndex;
    }
    if (last < s.length) el.appendChild(document.createTextNode(s.slice(last)));
    return el;
  }
  function plain(s) { return (s || '').replace(/[\[\]{}]/g, ''); }
  var TAGS = { 'in': 'يدخل في علم الصرف', out: 'لا يدخل في علم الصرف', used: 'مستعمل', unused: 'مهمل' };
  function realForms(n) { return n.forms.filter(function (f) { return f !== SEP; }); }
  function leafCount(n) {
    if (n.forms) return realForms(n).length;
    if (!n.kids) return 1;
    return n.kids.reduce(function (a, c) { return a + leafCount(c); }, 0);
  }

  function build(n, parent, depth) {
    if (!n.id || byId[n.id]) throw new Error('tree: missing or duplicate id for «' + n.t + '»');
    n.parent = parent; n.depth = depth;
    byId[n.id] = n;
    all.push(n);
    var hasKids = !!(n.kids && n.kids.length);
    var kind = n.k || (hasKids ? 'grp' : 'leaf');
    n.kind = kind;

    var li = mk('li', 'kid' + (depth === 0 ? ' top' : ''));
    li.setAttribute('role', 'none');
    var row = mk('div', 'row');
    var btn = mk('button', 'node k-' + kind + (n.forms ? ' has-forms' : '') + (n.d ? ' has-def' : '') + (n.tag ? ' t-' + n.tag : ''));
    btn.type = 'button';
    btn.tabIndex = -1;
    btn.setAttribute('role', 'treeitem');
    btn.setAttribute('aria-level', depth + 1);
    btn.dataset.id = n.id;

    n.chips = [];
    if (n.forms) {
      var lbl = mk('span', 'lbl');
      lbl.appendChild(rich(mk('span', ''), n.t));
      var cnt = realForms(n).length;
      if (cnt > 1) lbl.appendChild(mk('small', '', ar(cnt) + ' صيغ'));
      btn.appendChild(lbl);
      var chips = mk('span', 'chips');
      var many = n.forms.length > 24;
      if (many) btn.classList.add('many');
      var cols = n.cols || (many ? 4 : n.forms.length === 1 ? 1 : 3);
      chips.style.setProperty('--cols', cols);
      if (cols === 2) chips.classList.add('wide');
      var idx = 0;
      n.forms.forEach(function (f) {
        if (f === SEP) { chips.appendChild(mk('span', 'sep')); return; }
        var c = rich(mk('span', 'chip'), f);
        c.style.setProperty('--i', idx);
        c.dataset.i = idx++;
        chips.appendChild(c);
        n.chips.push({ el: c, text: plain(f) });
      });
      btn.appendChild(chips);
      if (n.note) btn.appendChild(rich(mk('span', 'note'), n.note));
      if (n.tag) btn.appendChild(mk('span', 'tagline ' + n.tag, TAGS[n.tag]));
      btn.setAttribute('aria-label', plain(n.t) + ': ' + realForms(n).map(plain).join('، ') + (n.note ? '. ' + plain(n.note) : '') + (n.tag ? '. ' + TAGS[n.tag] : ''));
    } else {
      var txt = rich(mk('span', 'txt'), n.t);
      if (n.tag) { txt.appendChild(mk('span', 'tagline ' + n.tag, TAGS[n.tag])); btn.classList.add('tagged'); }
      btn.appendChild(txt);
    }
    if (hasKids) {
      var tog = mk('span', 'tog');
      tog.setAttribute('aria-hidden', 'true');
      btn.appendChild(tog);
      /* a closed node shows its number of branches, or, when its only child is a forms card, its number of forms */
      var only = n.kids.length === 1 && n.kids[0].forms ? realForms(n.kids[0]).length : 0;
      var badge = mk('span', 'cnt', ar(only || n.kids.length));
      badge.setAttribute('aria-hidden', 'true');
      btn.appendChild(badge);
      btn.setAttribute('aria-expanded', 'true');
    }
    row.appendChild(btn);

    if (hasKids) {
      var ul = mk('ul', 'kids');
      ul.setAttribute('role', 'group');
      n.kids.forEach(function (c) { ul.appendChild(build(c, n, depth + 1)); });
      row.appendChild(ul);
    }
    li.appendChild(row);
    n.li = li; n.btn = btn; n.hasKids = hasKids;

    btn.addEventListener('click', function (e) {
      var chipEl = e.target.closest ? e.target.closest('.chip') : null;
      select(n, chipEl);
      if (hasKids) toggle(n, n.li.classList.contains('closed'));
      writeHash();
      updateHL();
    });
    return li;
  }

  function setOpen(n, open) {
    if (!n.hasKids) return;
    n.li.classList.toggle('closed', !open);
    n.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function toggle(n, open) {
    if (open && focusMode && n.parent) {
      n.parent.kids.forEach(function (s) { if (s !== n) setOpen(s, false); });
    }
    setOpen(n, open);
  }
  function openPath(n) { for (var p = n.parent; p; p = p.parent) setOpen(p, true); }

  function setTab(n) {
    all.forEach(function (x) { x.btn.tabIndex = -1; });
    n.btn.tabIndex = 0;
  }

  function select(n, chipEl) {
    if (selected) {
      selected.btn.classList.remove('sel');
      selected.btn.removeAttribute('aria-selected');
      selected.li.classList.remove('is-sel');
      for (var q = selected; q; q = q.parent) { q.li.classList.remove('on-path'); q.btn.classList.remove('in-path'); }
      selected.chips.forEach(function (c) { c.el.classList.remove('sel'); });
    }
    selected = n;
    selChip = chipEl || null;
    setTab(n);
    n.btn.classList.add('sel');
    n.btn.setAttribute('aria-selected', 'true');
    n.li.classList.add('is-sel');
    if (chipEl) chipEl.classList.add('sel');
    var path = [];
    for (var p = n; p; p = p.parent) {
      p.li.classList.add('on-path');
      if (p !== n) p.btn.classList.add('in-path');
      path.unshift(p);
    }
    renderCrumb(path, chipEl ? chipEl.textContent : null);
    updateHL();
    walkUpdate();
  }

  function renderCrumb(path, chipText) {
    var crumb = document.getElementById('crumb');
    crumb.textContent = '';
    crumb.appendChild(mk('span', 'k', 'المسار:'));
    path.forEach(function (p, i) {
      if (i > 0) crumb.appendChild(mk('span', 'arrow', '\u2190'));
      var isLast = i === path.length - 1 && !chipText;
      var b = mk('button', 'step' + (isLast ? ' last' : ''), plain(p.t));
      b.type = 'button';
      b.addEventListener('click', function () { openPath(p); select(p); writeHash(); p.btn.focus({ preventScroll: true }); p.btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
      crumb.appendChild(b);
    });
    if (chipText) {
      crumb.appendChild(mk('span', 'arrow', '\u2190'));
      crumb.appendChild(mk('span', 'form', plain(chipText)));
    }
    var n = path[path.length - 1];
    var tail = mk('span', 'tail');
    var meta = n.hasKids ? 'فروعه: ' + ar(n.kids.length) + ' · ما تحته: ' + ar(leafCount(n)) : (n.chips.length > 1 ? ar(n.chips.length) + ' صيغ' : '');
    if (meta && !chipText) tail.appendChild(mk('span', 'meta', meta));
    var copy = mk('button', 'ctl copy', 'نسخ الرابط');
    copy.type = 'button';
    copy.addEventListener('click', copyLink);
    tail.appendChild(copy);
    crumb.appendChild(tail);
    if (n.d) {
      var d = mk('p', 'def');
      d.appendChild(mk('b', '', plain(n.t) + ': '));
      d.appendChild(document.createTextNode(n.d));
      crumb.appendChild(d);
    }
  }

  /* links: #id opens and selects a node; #id.2 also selects its third form */
  function writeHash() {
    if (!selected) return;
    var h = '#' + selected.id + (selChip ? '.' + selChip.dataset.i : '');
    try { history.replaceState(null, '', h); } catch (e) { location.hash = h; }
  }
  function readHash() {
    var m = /^#([A-Za-z0-9_-]+)(?:\.(\d+))?$/.exec(location.hash || '');
    if (!m || !byId[m[1]]) return false;
    var n = byId[m[1]];
    openPath(n);
    setOpen(n, true);
    var chip = m[2] != null && n.chips[+m[2]] ? n.chips[+m[2]].el : null;
    select(n, chip);
    setTimeout(function () { (chip || n.btn).scrollIntoView({ block: 'center', inline: 'center' }); }, 60);
    return true;
  }
  var toastEl = document.getElementById('toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }
  function copyLink() {
    writeHash();
    var url = location.href;
    function fallback() {
      var t = mk('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t);
      toast(ok ? 'نُسخ رابط هذا الفرع' : url);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast('نُسخ رابط هذا الفرع'); }, fallback);
    } else fallback();
  }

  tree.appendChild(build(DATA, null, 0));
  all[0].btn.tabIndex = 0;
  /* ==== walk: the bottom bar's السابق / التالي go through the tree in reading order
     (root first, depth first); at either end they lead to the neighbouring lesson page.
     Shared by assets/tree.js and index.html; copied by _work/specs/walk_sync.py ==== */
  var WK = null;                              /* the bar comes after this script in the page: find it when needed */
  function wkBar() {
    if (WK) return WK;
    var nav = document.querySelector('.pagenav');
    if (!nav) return null;
    function page(a) {
      if (!a || !a.getAttribute('href')) return null;
      var t = a.querySelector('.pn-ttl');
      return { href: a.getAttribute('href'), t: t ? t.textContent : '' };
    }
    WK = { nav: nav, prevPage: page(nav.querySelector('.pn-prev')), nextPage: page(nav.querySelector('.pn-next')) };
    return WK;
  }
  var WK_ICON = {
    prev: '<svg class="pn-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    next: '<svg class="pn-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  function wkText(n) { return String(n.t).replace(/[\[\]{}]/g, ''); }
  function wkEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function walkTo(n) {
    for (var p = n.parent; p; p = p.parent) toggle(p, true);
    if (n.kids && n.kids.length) toggle(n, true);
    select(n);
    writeHash();
    updateHL();
    setTimeout(function () {
      n.btn.focus({ preventScroll: true });
      n.btn.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
    }, 40);
  }
  function wkSide(dir, label, title, target, href) {
    var old = WK.nav.querySelector('.pn-' + dir);
    var el = document.createElement(target || href ? (href ? 'a' : 'button') : 'span');
    el.className = 'pn pn-' + dir + (target || href ? '' : ' off');
    if (!target && !href) { el.setAttribute('aria-hidden', 'true'); old.replaceWith(el); return; }
    if (href) { el.href = href; el.rel = dir; } else el.type = 'button';
    el.title = label + ': ' + title;
    var txt = '<span class="pn-txt"><span class="pn-dir">' + wkEsc(label) + '</span><span class="pn-ttl">' + wkEsc(title) + '</span></span>';
    el.innerHTML = dir === 'prev' ? WK_ICON.prev + txt : txt + WK_ICON.next;
    if (target) el.addEventListener('click', function () { walkTo(target); });
    old.replaceWith(el);
  }
  function walkUpdate() {
    if (!wkBar()) return;
    var i = selected ? all.indexOf(selected) : -1;
    if (i > 0) wkSide('prev', 'السابق', wkText(all[i - 1]), all[i - 1]);
    else if (WK.prevPage) wkSide('prev', 'الدرس السابق', WK.prevPage.t, null, WK.prevPage.href);
    else wkSide('prev');
    if (i < 0) wkSide('next', 'ابدأ', wkText(all[0]), all[0]);
    else if (i < all.length - 1) wkSide('next', 'التالي', wkText(all[i + 1]), all[i + 1]);
    else if (WK.nextPage) wkSide('next', 'الدرس التالي', WK.nextPage.t, null, WK.nextPage.href);
    else wkSide('next');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', walkUpdate); else walkUpdate();
  /* ==== end walk ==== */

  /* accent overlay on the vertical spine, from the parent's junction to each on-path child */
  function updateHL() {
    var old = tree.querySelectorAll('.hl');
    for (var i = 0; i < old.length; i++) old[i].remove();
    if (!selected) return;
    for (var p = selected; p && p.parent; p = p.parent) {
      var li = p.li, kids = li.parentElement;
      if (!kids || !kids.offsetHeight) continue;
      var y1, y2;
      if (mq.matches) { y1 = 0; y2 = li.offsetTop + 33; }
      else {
        var c = li.offsetTop + li.offsetHeight / 2, j = kids.offsetHeight / 2;
        y1 = Math.min(c, j) - 1; y2 = Math.max(c, j) + 1;
      }
      if (y2 - y1 < 3) continue;
      var h = document.createElement('span');
      h.className = 'hl'; h.style.top = y1 + 'px'; h.style.height = (y2 - y1) + 'px';
      kids.appendChild(h);
    }
  }

  var mainDepth = CFG.mainDepth == null ? 1 : CFG.mainDepth;
  function resetOpen(fn) { all.forEach(function (n) { setOpen(n, fn(n)); }); updateHL(); }
  /* closed trees (openAll: false) start at the main branches; a share link then opens only its own path */
  if (CFG.openAll === false) resetOpen(function (n) { return n.depth < mainDepth; });
  if (!readHash() && CFG.openAll !== false) resetOpen(function () { return true; });
  window.addEventListener('hashchange', readHash);

  document.getElementById('btn-all').addEventListener('click', function () { resetOpen(function () { return true; }); });
  document.getElementById('btn-none').addEventListener('click', function () { resetOpen(function (n) { return n.depth === 0; }); });
  document.getElementById('btn-main').addEventListener('click', function () {
    resetOpen(function (n) { return n.depth < mainDepth; });
  });
  var fbtn = document.getElementById('btn-focus');
  fbtn.addEventListener('click', function () {
    focusMode = !focusMode;
    fbtn.setAttribute('aria-pressed', focusMode ? 'true' : 'false');
    toast(focusMode ? 'وضع التركيز: يُفتح فرع واحد في كل مستوى' : 'أُلغي وضع التركيز');
  });

  /* keyboard: arrows move between visible nodes; the tree grows leftward, so ← goes deeper */
  function visible() {
    return all.filter(function (n) {
      for (var p = n.parent; p; p = p.parent) if (p.li.classList.contains('closed')) return false;
      return true;
    });
  }
  function focusNode(n) { setTab(n); n.btn.focus(); n.btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  tree.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.node');
    if (!b) return;
    var n = byId[b.dataset.id];
    var vis = visible(), i = vis.indexOf(n);
    if (e.key === 'ArrowDown') { if (vis[i + 1]) focusNode(vis[i + 1]); }
    else if (e.key === 'ArrowUp') { if (vis[i - 1]) focusNode(vis[i - 1]); }
    else if (e.key === 'ArrowLeft') {
      if (n.hasKids && n.li.classList.contains('closed')) { toggle(n, true); updateHL(); }
      else if (n.hasKids) focusNode(n.kids[0]);
    }
    else if (e.key === 'ArrowRight') {
      if (n.hasKids && !n.li.classList.contains('closed')) { setOpen(n, false); updateHL(); }
      else if (n.parent) focusNode(n.parent);
    }
    else if (e.key === 'Home') focusNode(vis[0]);
    else if (e.key === 'End') focusNode(vis[vis.length - 1]);
    else return;
    e.preventDefault();
  });

  /* search with next / previous; also matches definitions and notes */
  var input = document.getElementById('q');
  var count = document.getElementById('count');
  var prevB = document.getElementById('hit-prev'), nextB = document.getElementById('hit-next');
  var hits = [], hitIdx = -1;
  function showHit(k) {
    if (!hits.length) return;
    hitIdx = (k + hits.length) % hits.length;
    hits.forEach(function (h) { h.btn.classList.remove('cur'); });
    var n = hits[hitIdx];
    n.btn.classList.add('cur');
    count.textContent = ar(hitIdx + 1) + ' من ' + ar(hits.length);
    n.btn.scrollIntoView({ block: 'center', inline: 'center' });
  }
  input.addEventListener('input', function () {
    var q = norm(input.value);
    all.forEach(function (n) {
      n.btn.classList.remove('hit', 'dim', 'cur');
      n.chips.forEach(function (c) { c.el.classList.remove('hit'); });
    });
    hits = []; hitIdx = -1;
    prevB.hidden = nextB.hidden = true;
    if (!q) { count.textContent = ''; updateHL(); return; }
    var onPath = new Set();
    all.forEach(function (n) {
      var hit = norm(n.t).indexOf(q) !== -1 || norm(n.d).indexOf(q) !== -1 || norm(n.note).indexOf(q) !== -1;
      n.chips.forEach(function (c) {
        if (norm(c.text).indexOf(q) !== -1) { c.el.classList.add('hit'); hit = true; }
      });
      if (hit) {
        hits.push(n);
        for (var p = n; p; p = p.parent) onPath.add(p);
      }
    });
    all.forEach(function (n) {
      if (hits.indexOf(n) !== -1) n.btn.classList.add('hit');
      else if (!onPath.has(n)) n.btn.classList.add('dim');
    });
    hits.forEach(openPath);
    updateHL();
    if (!hits.length) { count.textContent = 'لا توجد نتائج'; return; }
    prevB.hidden = nextB.hidden = hits.length < 2;
    showHit(0);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); showHit(e.shiftKey ? hitIdx - 1 : hitIdx + 1); }
    else if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); }
  });
  nextB.addEventListener('click', function () { showHit(hitIdx + 1); });
  prevB.addEventListener('click', function () { showHit(hitIdx - 1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });

  /* fit the horizontal tree to the available width; outline layout on narrow screens */
  var stage = document.getElementById('stage');
  var fitEl = document.getElementById('fit');
  function fit() {
    if (mq.matches) {
      fitEl.style.width = ''; fitEl.style.height = ''; tree.style.transform = '';
      return;
    }
    var cs = getComputedStyle(stage);
    var avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var w = tree.offsetWidth, h = tree.offsetHeight;
    if (!w || !h) return;
    var s = Math.max(0.75, Math.min(1, avail / w));
    fitEl.style.width = (w * s) + 'px';
    fitEl.style.height = (h * s) + 'px';
    tree.style.transform = 'scale(' + s + ')';
  }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { requestAnimationFrame(function () { fit(); updateHL(); }); });
    ro.observe(tree); ro.observe(stage);
  }
  window.addEventListener('resize', fit);
  if (mq.addEventListener) mq.addEventListener('change', function () { fit(); updateHL(); });
  fit();
})();
