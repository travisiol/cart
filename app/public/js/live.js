// La landing en direct : vrais chiffres dans la bande d'état et vraies commandes sous le ticket, dès qu'il y en a.
// Sans serveur (page statique) ou sans commande, rien ne change : on n'affiche jamais de chiffre inventé.
(function () {
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LABEL = { awaiting_review: 'Quote pending', waiting_funds: 'Waiting for fees', paying: 'Paying', paid: 'Paid', ordered: 'Ordered', shipped: 'Shipped', delivered: 'Delivered', failed: 'Cancelled' };

  fetch('/api/stats').then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
    if (!s || !s.coins) return;
    var set = function (id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; };
    set('st1', 'Coins listed · <b>' + s.coins + '</b>');
    set('st2', 'Orders paid · <b>' + s.orders + '</b>');
    set('st3', 'Delivered · <b>' + s.delivered + '</b>');
  }).catch(function () {});

  fetch('/api/coins').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.coins || !j.coins.length) return;
    document.getElementById('coinlist').innerHTML = j.coins.slice(0, 24).map(function (c) {
      return '<a href="/coin/' + encodeURIComponent(c.mint) + '">' + (c.image ? '<img src="' + esc(c.image) + '" alt="">' : '') + '$' + esc(c.symbol) + '</a>';
    }).join('');
    document.getElementById('coinsrow').hidden = false;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }).catch(function () {});

  fetch('/api/feed').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.orders || !j.orders.length) return;
    var box = document.getElementById('liveorders');
    box.innerHTML = j.orders.slice(0, 8).map(function (o) {
      return '<a href="/coin/' + encodeURIComponent(o.mint) + '">' +
        (o.coinImage ? '<img src="' + esc(o.coinImage) + '" alt="">' : '<span></span>') +
        '<span><b>' + esc(o.item.title) + '</b><small>$' + esc(o.symbol) + (o.amountUsd ? ' · $' + esc(o.amountUsd) + ' in USDC' : '') + (o.orderNumber ? ' · ' + esc(o.orderNumber) : '') + '</small></span>' +
        '<em>' + esc(LABEL[o.status] || o.status) + '</em></a>';
    }).join('');
    document.getElementById('livelist').hidden = false;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }).catch(function () {});
})();
