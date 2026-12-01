// Le registre public (/orders) : toutes les vraies commandes, filtrables par statut et par coin (?coin=<mint>).
// Sans commande, on montre un reçu vierge avec ses colonnes : jamais une fausse ligne.
(function () {
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // libellé + intensité : trois citrons pour le chemin du colis, ambre seulement pour un devis en attente (DESIGN.md)
  var STATUS = {
    awaiting_review: ['Quote pending', 's-quote'], waiting_funds: ['Waiting', 's-wait'], paying: ['Paying', 's-wait'],
    paid: ['Paid', 's-paid'], ordered: ['Ordered', 's-low'], shipped: ['Shipped', 's-mid'], delivered: ['Delivered', 's-done'], failed: ['Cancelled', 's-wait'],
  };
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var when = function (t) { var d = new Date(t); return MON[d.getUTCMonth()] + ' ' + String(d.getUTCDate()).padStart(2, '0') + ' · ' + d.toISOString().slice(11, 16) + ' UTC'; };
  var short = function (m) { return m.slice(0, 4) + '…' + m.slice(-4); };
  var tx = function (sig, label) { return sig ? '<a href="https://solscan.io/tx/' + esc(sig) + '" target="_blank" rel="noopener">' + label + ' ↗</a>' : ''; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var coin = new URLSearchParams(location.search).get('coin') || '';
  var status = '', offset = 0, PAGE = 50, first = true;
  var reg = document.getElementById('reg'), more = document.getElementById('more'), morerow = document.getElementById('morerow'), said = document.getElementById('said');

  if (coin) document.getElementById('csv').href = '/api/orders?format=csv&coin=' + encodeURIComponent(coin);

  var HEAD = '<div class="rh" role="row"><span role="columnheader">When</span><span role="columnheader">Coin</span><span role="columnheader">Item</span><span role="columnheader">Amount</span><span role="columnheader">Status</span><span role="columnheader">Proof</span></div>';

  function row(o, reveal) {
    var st = STATUS[o.status] || [o.status, 's-wait'];
    var proof = [tx(o.payTx, 'Payment'), tx(o.swapTx, 'Swap'), tx(o.cutTx, 'Cart&#39;s cut')].filter(Boolean).join('');
    var meta = [o.orderNumber && 'Order ' + esc(o.orderNumber), o.byVote ? 'Picked by holders' : 'Picked by the agent (no votes)'].filter(Boolean).join(' · ');
    var letter = esc((o.symbol || '?')[0]);
    var av = o.coinImage
      ? '<img src="' + esc(o.coinImage) + '" alt="" data-i="' + letter + '" onerror="var s=document.createElement(&#39;span&#39;);s.className=&#39;ini&#39;;s.textContent=this.dataset.i;this.replaceWith(s)">'
      : '<span class="ini" aria-hidden="true">' + letter + '</span>';
    return '<article class="rl hud' + (o.status === 'delivered' ? ' done' : '') + '" role="row"' + (reveal ? ' data-r' : '') + '>' +
      '<time role="cell" datetime="' + new Date(o.createdAt).toISOString() + '">' + when(o.createdAt) + '</time>' +
      '<a role="cell" class="rc" href="/coin/' + encodeURIComponent(o.mint) + '">' + av + '$' + esc(o.symbol) + '</a>' +
      '<div role="cell" class="ri"><b>' + esc(o.item.title) + '</b><small>' + meta + '</small></div>' +
      '<span role="cell" class="ra">' + (o.amountUsd ? '$' + esc(o.amountUsd) : '—') + '</span>' +
      '<span role="cell" class="st ' + st[1] + '">' + st[0] + '</span>' +
      '<span role="cell" class="rp">' + (proof || '<em>No payment yet</em>') + '</span>' +
      '</article>';
  }

  // registre vide : un reçu vierge, la première ligne dit ce qui viendra
  var D = '<span class="dash"></span>';
  var GHOST = HEAD +
    '<div class="rl hud ghost first" role="row" data-r><time role="cell">— · —:— UTC</time><span role="cell">' + D + '</span>' +
    '<div role="cell" class="ri"><b>The first order lands here.</b><small>The minute the agent pays for it, with its payment on Solscan.</small></div>' +
    '<span role="cell" class="ra">$—</span><span role="cell" class="st s-wait">Waiting</span><span role="cell" class="rp"><em>Payment · Swap · Cart&#39;s cut</em></span></div>' +
    [1, 2].map(function () { return '<div class="rl hud ghost" data-r aria-hidden="true"><span>' + D + '</span><span>' + D + '</span><span>' + D + '</span><span>' + D + '</span><span>' + D + '</span><span>' + D + '</span></div>'; }).join('');
  var BLANK = '<div class="blank solo" data-r>' +
    '<div class="row"><a class="btn" href="/list">List your coin</a><a class="btn ghost" href="/docs#verify">How to check a receipt</a></div></div>';

  function sums(s) {
    var box = document.getElementById('sums');
    if (!s || !s.orders) return;
    box.innerHTML =
      '<div class="hud" data-r><b data-count="' + s.orders + '">' + s.orders + '</b><span>Paid</span></div>' +
      '<div class="hud" data-r><b>$<i data-count="' + Math.round(s.spentUsd) + '">' + Math.round(s.spentUsd) + '</i></b><span>USDC spent</span></div>' +
      '<div class="hud" data-r><b data-count="' + s.delivered + '">' + s.delivered + '</b><span>Delivered</span></div>';
    box.hidden = false;
    if (window.cartReveal) window.cartReveal(box);
    if (window.cartCount) window.cartCount(box);
  }

  function load(append) {
    if (!append) offset = 0;
    var q = '/api/orders?limit=' + PAGE + '&offset=' + offset + (status ? '&status=' + status : '') + (coin ? '&coin=' + encodeURIComponent(coin) : '');
    more.disabled = true;
    fetch(q).then(function (r) { return r.json(); }).then(function (j) {
      if (j.error) { reg.innerHTML = '<div class="empty">' + esc(j.error) + ' <a href="/orders">See every receipt</a>.</div>'; return; }
      var reveal = first; // seules les lignes du premier chargement glissent en place ; un filtre ne rejoue pas l'entrée
      if (first) {
        first = false; sums(j.sums);
        if (coin) {
          var f = document.getElementById('fcoin');
          f.innerHTML = 'Coin<b>' + (j.orders[0] ? '$' + esc(j.orders[0].symbol) : esc(short(coin))) + '</b><a href="/orders" aria-label="Show every coin">×</a>';
          f.hidden = false;
        }
      }
      if (!j.total && !status && !coin) { document.querySelector('.rbar').hidden = true; reg.innerHTML = GHOST; reg.insertAdjacentHTML('afterend', BLANK); }
      else if (!j.total) reg.innerHTML = '<div class="empty">' + (coin && !status ? 'No orders for this coin yet. The first one shows up here the minute the agent pays for it.' : 'No order matches this filter yet.') + '</div>';
      else {
        var html = j.orders.map(function (o) { return row(o, reveal); }).join('');
        if (append) reg.insertAdjacentHTML('beforeend', html); else reg.innerHTML = HEAD + html;
      }
      if (!reveal && !append && !calm && reg.animate) reg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      offset += j.orders.length;
      morerow.hidden = !(j.total > offset);
      more.disabled = false;
      said.textContent = j.total ? j.total + ' order' + (j.total === 1 ? '' : 's') : 'No orders';
      if (window.cartReveal) window.cartReveal(reg.parentNode);
    }).catch(function () { reg.innerHTML = '<div class="empty">The register is not available right now. Try again in a minute.</div>'; });
  }

  [].forEach.call(document.querySelectorAll('.chip'), function (b) {
    b.setAttribute('aria-pressed', b.classList.contains('on'));
    b.onclick = function () {
      if (b.classList.contains('on')) return;
      [].forEach.call(document.querySelectorAll('.chip'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      status = b.getAttribute('data-s'); load(false);
    };
  });
  more.onclick = function () { load(true); };
  load(false);
})();
