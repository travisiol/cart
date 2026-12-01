// La barre d'état de l'agent (pages List, Coin, Docs) : son vrai mode, lu sur /api/status. Jamais de promesse en avance.
(function () {
  var bar = document.getElementById('agentbar');
  if (!bar) return;
  var txt = bar.querySelector('.astate');
  var ago = function (t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };
  var hhmm = function (t) { return new Date(t).toISOString().slice(11, 16) + ' UTC'; };
  fetch('/api/status').then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
    if (!s) { txt.textContent = 'The agent status is not available right now.'; return; }
    if (s.mode === 'live') {
      bar.classList.add('live');
      txt.textContent = 'Agent live · ' + (s.lastRunAt ? 'last run ' + ago(s.lastRunAt) : 'first run soon') + ' · next run ' + hhmm(s.nextRunAt) + ' · ' + s.coins + ' active coin' + (s.coins === 1 ? '' : 's');
    } else {
      bar.classList.add('test'); bar.classList.remove('on');
      txt.textContent = 'Getting ready · the agent is not paying for orders yet. Listing is open; ' + (location.pathname === '/orders' ? 'the first real order will land right here.' : 'the first real order will show up on the receipts page.');
    }
  }).catch(function () { txt.textContent = 'The agent status is not available right now.'; });
})();
