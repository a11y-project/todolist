(function () {
  var EXP = document.body.dataset.exp; // "a" ou "b"
  var P = window.PRODUCTS;
  var state = { fav: {}, cart: {} };
  var lastId = null, sheetTrigger = null;
  var $ = function (s) { return document.querySelector(s); };
  var fmt = function (n) { return n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }); };
  var rate = function (n) { return n.toLocaleString('fr-FR', { minimumFractionDigits: 1 }); };
  var pct = function (p) { return p.old ? Math.round((1 - p.price / p.old) * 100) : 0; };
  var find = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var live = $('#live'), toast = $('#toast'), toastTimer;
  function announce(msg) {
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 60);
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function counts() {
    var favs = Object.keys(state.fav).length;
    var items = Object.keys(state.cart).reduce(function (a, k) { return a + state.cart[k]; }, 0);
    $('#summary').innerHTML = '<span>Favoris : ' + favs + '</span><span>Panier : ' + items + '</span>';
  }

  function toggleFav(p) {
    var on = !state.fav[p.id];
    if (on) state.fav[p.id] = true; else delete state.fav[p.id];
    refresh(p);
    announce(p.name + (on ? ' ajouté aux favoris' : ' retiré des favoris'));
  }
  function addCart(p) {
    state.cart[p.id] = (state.cart[p.id] || 0) + 1;
    refresh(p);
    announce(p.name + ' ajouté au panier. ' + state.cart[p.id] + ' dans le panier');
  }

  /* ---------- Expérience A : cartes classiques ---------- */
  function priceHtml(p) {
    var h = '<span class="now">' + fmt(p.price) + '</span>';
    if (p.old) h += '<s><span class="sr">au lieu de </span>' + fmt(p.old) + '</s><span class="badge"><span class="sr">Promotion : </span>−' + pct(p) + ' %</span>';
    return h;
  }
  function cardA(p) {
    return '<li class="card" data-id="' + p.id + '"><article aria-labelledby="t-' + p.id + '">' +
      '<div class="thumb" aria-hidden="true" style="background:' + p.color + '">' + p.emoji + '</div>' +
      '<div class="body"><h2 id="t-' + p.id + '"><a href="#produit-' + p.id + '" data-focus="' + p.id + '">' + esc(p.name) + '</a></h2>' +
      '<p class="price">' + priceHtml(p) + '</p>' +
      '<p class="meta">Note ' + rate(p.rating) + ' sur 5 (' + p.reviews + ' avis) · ' + p.stock + '</p>' +
      '<p class="state"></p>' +
      '<div class="actions">' +
      '<button type="button" class="btn fav" aria-pressed="false" aria-label="Favori, ' + esc(p.name) + '"><span aria-hidden="true">♡</span> Favori</button>' +
      '<button type="button" class="btn primary cart" aria-label="Ajouter au panier, ' + esc(p.name) + '">Ajouter au panier</button>' +
      '</div></div></article></li>';
  }
  function refreshA(p, li) {
    var f = li.querySelector('.fav'), on = !!state.fav[p.id];
    f.setAttribute('aria-pressed', on);
    f.firstElementChild.textContent = on ? '♥' : '♡';
    var q = state.cart[p.id];
    li.querySelector('.state').textContent = q ? q + ' dans le panier' : '';
  }

  /* ---------- Expérience B : carte = un seul bouton ---------- */
  function labelB(p) {
    var s = p.name + '. ' + fmt(p.price);
    if (p.old) s += ', promotion moins ' + pct(p) + ' pour cent, au lieu de ' + fmt(p.old);
    s += '. Note ' + rate(p.rating) + ' sur 5, ' + p.reviews + ' avis. ' + p.stock + '.';
    if (state.fav[p.id]) s += ' Dans vos favoris.';
    if (state.cart[p.id]) s += ' ' + state.cart[p.id] + ' dans le panier.';
    return s;
  }
  function cardB(p) {
    return '<li class="card" data-id="' + p.id + '"><button type="button" class="card-btn" data-focus="' + p.id + '" aria-haspopup="dialog" aria-describedby="hint">' +
      '<div class="thumb" aria-hidden="true" style="background:' + p.color + '">' + p.emoji + '</div>' +
      '<div class="body" aria-hidden="true"><h2>' + esc(p.name) + '</h2><p class="price">' + priceHtml(p).replace(/class="sr"/g, 'class="sr" hidden') + '</p>' +
      '<p class="meta">Note ' + rate(p.rating) + ' sur 5 (' + p.reviews + ' avis) · ' + p.stock + '</p><p class="state"></p></div></button></li>';
  }
  function refreshB(p, li) {
    var b = li.querySelector('.card-btn');
    b.setAttribute('aria-label', labelB(p));
    var t = [];
    if (state.fav[p.id]) t.push('♥ Favori');
    if (state.cart[p.id]) t.push(state.cart[p.id] + ' dans le panier');
    li.querySelector('.state').textContent = t.join(' · ');
  }

  function refresh(p) {
    var li = document.querySelector('li[data-id="' + p.id + '"]');
    (EXP === 'a' ? refreshA : refreshB)(p, li);
    counts();
    if (!$('#detail').hidden) renderDetail(p, true);
  }

  /* ---------- Feuille d'actions (expérience B) ---------- */
  var sheet = $('#sheet');
  function openSheet(p, trigger) {
    sheetTrigger = trigger;
    $('#sheet-title').textContent = p.name;
    var fav = !!state.fav[p.id];
    $('#sheet-actions').innerHTML =
      '<li><button type="button" class="btn" data-act="detail">Voir le détail</button></li>' +
      '<li><button type="button" class="btn primary" data-act="cart">Ajouter au panier</button></li>' +
      '<li><button type="button" class="btn" data-act="fav">' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '</button></li>';
    sheet.hidden = false; sheet.dataset.id = p.id;
    $('#app-header').inert = $('main').inert = $('footer.bar').inert = true;
    sheet.querySelector('[data-act]').focus();
  }
  function closeSheet(restore) {
    sheet.hidden = true;
    $('#app-header').inert = $('main').inert = $('footer.bar').inert = false;
    if (restore !== false && sheetTrigger) sheetTrigger.focus();
  }
  if (sheet) {
    sheet.addEventListener('click', function (e) {
      if (e.target.classList.contains('scrim') || e.target.classList.contains('cancel')) return closeSheet();
      var act = e.target.closest('[data-act]'); if (!act) return;
      var p = find(sheet.dataset.id), a = act.dataset.act;
      if (a === 'detail') { closeSheet(false); lastId = p.id; location.hash = 'produit-' + p.id; return; }
      closeSheet();
      if (a === 'cart') addCart(p); else toggleFav(p);
    });
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return closeSheet();
      if (e.key !== 'Tab') return;
      var f = sheet.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Détail + routage ---------- */
  function renderDetail(p, keepFocus) {
    var d = $('#detail'), active = document.activeElement && document.activeElement.dataset.k;
    d.innerHTML = '<div class="thumb" aria-hidden="true" style="background:' + p.color + '">' + p.emoji + '</div>' +
      '<h1 id="detail-title" tabindex="-1">' + esc(p.name) + '</h1><p class="price">' + priceHtml(p) + '</p>' +
      '<p>' + esc(p.desc) + '</p><p class="meta">Note ' + rate(p.rating) + ' sur 5 (' + p.reviews + ' avis) · ' + p.stock + '</p>' +
      '<p class="state">' + (state.cart[p.id] ? state.cart[p.id] + ' dans le panier' : '') + '</p>' +
      '<div class="actions"><button type="button" class="btn" data-k="fav" aria-pressed="' + !!state.fav[p.id] + '">' + (state.fav[p.id] ? '♥' : '♡') + ' Favori</button>' +
      '<button type="button" class="btn primary" data-k="cart">Ajouter au panier</button></div>';
    d.dataset.id = p.id;
    if (keepFocus && active) d.querySelector('[data-k="' + active + '"]').focus();
  }
  $('#detail').addEventListener('click', function (e) {
    var k = e.target.closest('[data-k]'); if (!k) return;
    var p = find($('#detail').dataset.id);
    if (k.dataset.k === 'cart') addCart(p); else toggleFav(p);
  });
  function route(first) {
    var m = location.hash.match(/^#produit-(.+)$/), p = m && find(m[1]);
    $('#list').hidden = !!p; $('#detail').hidden = !p; $('#back-detail').hidden = !p; $('#back-home').hidden = !!p;
    if (p) {
      renderDetail(p);
      document.title = p.name + ' – ' + $('#app-title').textContent;
      $('#detail-title').focus();
    } else {
      document.title = $('#app-title').textContent;
      if (!first && lastId) { var t = document.querySelector('[data-focus="' + lastId + '"]'); if (t) t.focus(); }
    }
    document.querySelector('main').scrollTop = 0;
  }
  $('#back-detail').addEventListener('click', function () { history.back(); });
  window.addEventListener('hashchange', function () { route(false); });

  /* ---------- Rendu initial ---------- */
  var ul = $('#cards');
  ul.innerHTML = P.map(EXP === 'a' ? cardA : cardB).join('');
  P.forEach(function (p) { (EXP === 'a' ? refreshA : refreshB)(p, document.querySelector('li[data-id="' + p.id + '"]')); });
  ul.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-id]'); if (!li) return;
    var p = find(li.dataset.id);
    if (e.target.closest('a')) { lastId = p.id; return; }
    if (e.target.closest('.fav')) return toggleFav(p);
    if (e.target.closest('.cart')) return addCart(p);
    var b = e.target.closest('.card-btn');
    if (b) { lastId = p.id; openSheet(p, b); }
  });
  counts(); route(true);
})();
