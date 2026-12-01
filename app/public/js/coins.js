// L'annuaire (/coins) : les coins dont les frais arrivent vraiment, avec ce qu'ils ont acheté.
// Recherche par nom, ticker ou CA, tri par date, commandes ou dollars dépensés.
(function () {
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var day = function (t) { var d = new Date(t); return MON[d.getUTCMonth()] + ' ' + d.getUTCDate(); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dir = document.getElementById('dir'), q = document.getElementById('q'), said = document.getElementById('said');
  var all = [], key = 'new', drawn = false;

  function card(c, reveal) {
    var letter = esc((c.symbol || '?')[0]);
    var av = c.image
      ? '<img class="cav" src="' + esc(c.image) + '" alt="" loading="lazy" data-i="' + letter + '" onerror="var s=document.createElement(&#39;span&#39;);s.className=&#39;cav ini&#39;;s.textContent=this.dataset.i;this.replaceWith(s)">'
      : '<span class="cav ini">' + letter + '</span>';
    var last = c.lastItem
      ? '<p class="clast">Last: ' + esc(c.lastItem) + (c.lastUsd ? ' · <b>$' + esc(c.lastUsd) + '</b>' : '') + '</p>'
      : '<p class="clast">Shopping since ' + day(c.activeAt || c.createdAt) + '. First order on its way once fees cover an item.</p>';
    return '<a class="cc hud" href="/coin/' + encodeURIComponent(c.mint) + '"' + (reveal ? ' data-r' : '') + '>' +
      '<div class="ct">' + av + '<div><b>$' + esc(c.symbol) + '</b><small>' + esc(c.name) + '</small></div></div>' +
      '<span class="cm">' + esc(c.missionName) + '</span>' +
      '<dl class="cs"><div><dt>Orders</dt><dd>' + c.orders + '</dd></div><div><dt>Spent</dt><dd>$' + Math.round(c.spentUsd) + '</dd></div><div><dt>Delivered</dt><dd>' + c.delivered + '</dd></div></dl>' +
      last + '</a>';
  }

  function draw() {
    var s = q.value.trim().toLowerCase().replace(/^\$/, '');
    var list = all.filter(function (c) { return !s || c.symbol.toLowerCase().indexOf(s) >= 0 || c.name.toLowerCase().indexOf(s) >= 0 || c.mint.toLowerCase() === s; });
    list.sort(function (a, b) {
      if (key === 'orders') return b.orders - a.orders || b.spentUsd - a.spentUsd;
      if (key === 'spent') return b.spentUsd - a.spentUsd || b.orders - a.orders;
      return (b.activeAt || b.createdAt) - (a.activeAt || a.createdAt);
    });
    var reveal = !drawn; drawn = true; // seul le premier affichage glisse en place ; trier ou chercher ne rejoue pas l'entrée
    dir.innerHTML = list.length ? '<div class="cgrid">' + list.map(function (c) { return card(c, reveal); }).join('') + '</div>'
      : '<div class="empty">No coin matches “' + esc(q.value.trim()) + '”. If it&#39;s a pump.fun coin, <a href="/list">list it</a>.</div>';
    said.textContent = list.length + ' coin' + (list.length === 1 ? '' : 's');
    if (reveal && window.cartReveal) window.cartReveal(dir);
    else if (!calm && dir.animate) dir.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
  }

  // annuaire vide : des places libres ; la première mène à l'inscription
  var D = '<span class="dash"></span>';
  var EMPTY = '<div class="slots">' +
    '<a class="slot hud first" href="/list" data-r><b>YOUR COIN HERE</b><p>Paste the CA, pick a mission, route the creator fees on pump.fun. It shows up here once its fees start arriving.</p><span class="mini">List your coin</span></a>' +
    '<div class="slot hud" data-r aria-hidden="true"><b>$—</b>' + D + D + '</div>' +
    '<div class="slot hud" data-r aria-hidden="true"><b>$—</b>' + D + D + '</div>' +
    '</div><div class="blank" data-r><p>No coin is shopping yet. Listed but not here? Its fees haven&#39;t arrived yet; its own page still works at <code>/coin/&lt;CA&gt;</code>.</p><div class="row"><a class="btn ghost" href="/docs#listing">How listing works</a></div></div>';

  fetch('/api/coins').then(function (r) { return r.json(); }).then(function (j) {
    all = (j && j.coins) || [];
    if (!all.length) { dir.innerHTML = EMPTY; said.textContent = 'No coins yet'; if (window.cartReveal) window.cartReveal(dir); return; }
    document.getElementById('cbar').hidden = false;
    if (window.cartReveal) window.cartReveal(document.getElementById('cbar').parentNode);
    draw();
  }).catch(function () { dir.innerHTML = '<div class="empty">The directory is not available right now. Try again in a minute.</div>'; });

  q.oninput = draw;
  [].forEach.call(document.querySelectorAll('.chip'), function (b) {
    b.setAttribute('aria-pressed', b.classList.contains('on'));
    b.onclick = function () {
      [].forEach.call(document.querySelectorAll('.chip'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      key = b.getAttribute('data-k'); draw();
    };
  });
})();
