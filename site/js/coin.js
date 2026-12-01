// Page d'un coin : sa mission, son wallet de frais, le vote de l'heure (signé par wallet) et ses vraies commandes.
import { usable, onWallets, connect, current, disconnect, reconnect, signText, short, esc } from '/js/wallet.js';

const mint = decodeURIComponent(location.pathname.split('/').filter(Boolean)[1] || '');
const app = document.getElementById('app');
const IMG = { bear: '/img/vote-bear.webp', bricks: '/img/vote-bricks.webp', art: '/img/vote-art.webp' };
const STATUS = {
  awaiting_review: ['Quote pending', true], waiting_funds: ['Waiting for fees', true], paying: ['Paying', true],
  paid: ['Paid', false], ordered: ['Ordered', false], shipped: ['Shipped', false], delivered: ['Delivered', false], failed: ['Cancelled', true],
};
let data = null, picking = false, myVote = null, rendered = false;
const note = (t, cls = '') => { const n = document.getElementById('vnote'); if (n) { n.textContent = t; n.className = 'note ' + cls; } };

async function load() {
  const r = await fetch('/api/coin/' + encodeURIComponent(mint), { cache: 'no-store' });
  if (r.status === 404) {
    app.innerHTML = `<h1>NOT LISTED <span class="w">YET.</span></h1><p class="intro">This coin isn't on Cart. Anyone can list a pump.fun coin in a minute; it only goes live once its dev routes its fees to Cart.</p><div class="row"><a class="btn" href="/list">List a coin</a></div>`;
    showTitle();
    return;
  }
  data = await r.json();
  document.title = `${data.coin.name} ($${data.coin.symbol}) — Cart`;
  render();
}

// le titre est construit après le chargement : on déclenche son arrivée nous-mêmes
const showTitle = () => requestAnimationFrame(() => app.querySelectorAll('h1').forEach((h) => h.classList.add('in')));

function left(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? '1 h' : m + ' min';
}

function render() {
  const { coin, mission, vote, orders, active, funds } = data;
  const done = orders.filter((o) => ['paid', 'ordered', 'shipped', 'delivered'].includes(o.status));
  const w = current();
  app.innerHTML = `
    <div class="coinhead">
      ${coin.image ? `<img class="av" src="${esc(coin.image)}" alt="" onerror="this.outerHTML='<span class=&quot;ini&quot;>${esc(coin.symbol.slice(0, 1).toUpperCase())}</span>'">` : `<span class="ini">${esc(coin.symbol.slice(0, 1).toUpperCase())}</span>`}
      <img class="ccart" src="/img/cart-${orders.some((o) => o.status === 'delivered') ? 'happy' : active ? 'money' : 'neutral'}.webp" alt="" width="409" height="462">
      <div data-r><span class="tag">${active ? 'MISSION · ' + esc(mission ? mission.name.toUpperCase() : coin.mission) : 'UNCLAIMED · LISTED BY A VISITOR'}</span>
      <h1>${esc(coin.name)} <span class="w">$${esc(coin.symbol)}</span></h1></div>
    </div>
    ${active || orders.length ? `<div class="counts">
      <div class="hud" data-r><b data-count="${done.length}">${done.length}</b><span>Orders paid</span></div>
      <div class="hud" data-r><b data-count="${orders.filter((o) => o.status === 'ordered' || o.status === 'shipped').length}">${orders.filter((o) => o.status === 'ordered' || o.status === 'shipped').length}</b><span>On the way</span></div>
      <div class="hud" data-r><b data-count="${orders.filter((o) => o.status === 'delivered').length}">${orders.filter((o) => o.status === 'delivered').length}</b><span>Delivered</span></div>
    </div>` : ''}
    <div class="grid2">
      <section class="panel hud on" aria-labelledby="vt" data-r>
        ${active ? `<h2 id="vt">THIS HOUR'S <span class="w">VOTE.</span></h2>
        <p class="sub2">Holders pick what the agent buys next. Sign with your wallet: no transaction, no gas. Your vote weighs what you hold.</p>` : `<h2 id="vt">WHAT IT <span class="w">WOULD BUY.</span></h2>
        <p class="sub2">Once this coin's dev routes its fees to Cart, holders vote here every hour on items like these.</p>`}
        <div class="opts">${vote.items.map((it) => `
          <div class="opt${myVote === it.id ? ' mine' : ''}">
            ${IMG[it.id] ? `<img src="${IMG[it.id]}" alt="">` : `<div class="ph"><img src="/img/parcel.webp" alt="" style="width:44px;height:44px"></div>`}
            <div><h4>${esc(it.title)}<small>~$${it.usd}</small></h4>${active ? `<div class="bar"><i data-w="${it.share / 100}"></i></div>` : ''}</div>
            <div class="side">${active ? `<span class="pct">${it.share}%</span>
            <button class="mini vb" type="button" data-item="${esc(it.id)}" ${w ? '' : 'disabled'}>${myVote === it.id ? 'Your vote' : 'Vote'}</button>` : ''}</div>
          </div>`).join('')}
        </div>
        <div class="meta2"><span>${active ? `${vote.voters} voter${vote.voters === 1 ? '' : 's'} · closes in <span id="left">${left(vote.endsAt - Date.now())}</span>` : ''}</span><span>${w ? 'Wallet ' + esc(short(w.address)) + ' · <a href="#" id="sw" style="color:inherit">switch</a>' : ''}</span></div>
        ${w || !active ? '' : `<div class="row" style="margin-top:18px"><button class="btn" id="cw" type="button">Connect wallet to vote</button></div>`}
        <div class="wallets" id="wl"></div>
        <p class="note" id="vnote" aria-live="polite"></p>
      </section>
      <section class="panel hud" aria-labelledby="fw" data-r>
        <h2 id="fw">FEE <span class="w">WALLET.</span></h2>
        <p class="sub2">${active ? 'The coin\'s creator fees land here. Every hour the agent counts what landed, keeps 1%, and shops with the rest.' : 'To activate this coin, its dev adds this wallet to the coin\'s creator fee sharing on pump.fun.'}</p>
        <div class="addr"><code>${esc(coin.feeWallet)}</code></div>
        <div class="row" style="margin-top:0"><a class="mini ghost" href="https://solscan.io/account/${esc(coin.feeWallet)}" target="_blank" rel="noopener">See it on Solscan</a><button class="mini ghost" id="cp" type="button">Copy</button></div>
        ${active ? fundsBlock(funds) : ''}
        ${sharingLine(data.sharing)}
      </section>
    </div>
    <section style="margin-top:64px" aria-labelledby="oh" data-r>
      <span class="label" id="oh">Every order, out loud</span>
      ${orders.length ? `<div class="orders">${orders.map(orderRow).join('')}</div>`
        : `<div class="empty">No orders yet. The agent places the first one as soon as this coin's fees cover the item holders voted for. It will show up here with its payment on Solscan and its order number.</div>`}
    </section>`;
  bind();
  // barres du vote : elles se remplissent depuis 0 (la transition est dans le CSS)
  requestAnimationFrame(() => requestAnimationFrame(() => app.querySelectorAll('.bar i[data-w], .fb i[data-w]').forEach((i) => (i.style.transform = `scaleX(${i.dataset.w})`))));
  showTitle();
  if (!rendered) { rendered = true; if (window.cartReveal) window.cartReveal(app); if (window.cartCount) window.cartCount(app); }
  else app.querySelectorAll('[data-r]').forEach((el) => el.classList.add('in'));
}

// l'argent qui attend sur le wallet du coin, et ce qu'il manque pour le prochain objet
function fundsBlock(f) {
  if (!f) return '';
  const next = f.next ? `next: ${esc(f.next.title)}, ~$${f.next.usd.toFixed(2)} with shipping` : 'next item: none yet';
  const k = f.next && f.next.usd ? Math.min(1, f.usd / f.next.usd) : 0;
  return `<div class="funds"><div class="fl"><span>Waiting here: <b>$${f.usd.toFixed(2)}</b> (${f.sol.toFixed(4)} SOL${f.usdc ? ` + ${f.usdc.toFixed(2)} USDC` : ''})</span><span>${next}</span></div><div class="fb"><i data-w="${k}"></i></div></div>`;
}

// la répartition des frais sur pump.fun, lue sur la chaîne par le serveur
function sharingLine(sh) {
  if (!sh) return '';
  if (!sh.exists) return `<p class="note">Read from the chain: this coin has no fee sharing on pump.fun yet, so no fees flow here. Its dev can set it up once, then it's locked.</p>`;
  if (!sh.ourBps) return `<p class="note">Read from the chain: this coin's fee split doesn't include this wallet${sh.locked ? ', and it is locked. Fees can only come in by hand.' : '.'}</p>`;
  const pct = (sh.ourBps / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return `<p class="note ok">Read from the chain: this wallet receives ${pct}% of the coin's creator fees${sh.locked ? '. The split is locked on pump.fun.' : '.'}</p>`;
}

function orderRow(o) {
  const [label, wait] = STATUS[o.status] || [o.status, true];
  const bits = [
    o.orderNumber && `Order ${esc(o.orderNumber)}`,
    o.amountUsd && `$${esc(o.amountUsd)} in USDC`,
    o.payTx && `<a href="https://solscan.io/tx/${esc(o.payTx)}" target="_blank" rel="noopener">payment on Solscan</a>`,
    o.byVote ? 'picked by holders' : 'picked by the agent (no votes)',
    new Date(o.createdAt).toUTCString().slice(5, 22) + ' UTC',
  ].filter(Boolean);
  return `<article class="ord"><h4>${esc(o.item.title)}</h4><span class="st${wait ? ' wait' : ''}">${label}</span><p>${bits.join(' · ')}</p></article>`;
}

function bind() {
  const cw = document.getElementById('cw');
  if (cw) cw.onclick = () => { picking = true; showWallets(); };
  const sw = document.getElementById('sw');
  if (sw) sw.onclick = (e) => { e.preventDefault(); disconnect(); myVote = null; render(); };
  const cp = document.getElementById('cp');
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(data.coin.feeWallet); cp.textContent = 'Copied'; } catch {} };
  document.querySelectorAll('.vb').forEach((b) => (b.onclick = () => vote(b.dataset.item)));
  if (picking) showWallets();
}

function showWallets() {
  const wl = document.getElementById('wl');
  if (!wl) return;
  const ws = usable();
  wl.innerHTML = ws.length
    ? ws.map((w, i) => `<button class="mini ghost" type="button" data-w="${i}">${esc(w.name)}</button>`).join('')
    : `<span class="note">No Solana wallet found in this browser. Install Phantom, Solflare or Backpack, then reload.</span>`;
  wl.querySelectorAll('[data-w]').forEach((b) => (b.onclick = async () => {
    try { await connect(usable()[Number(b.dataset.w)]); picking = false; render(); } catch { note('Wallet connection was cancelled.', 'bad'); }
  }));
}

async function vote(item) {
  const w = current();
  if (!w) return;
  const round = data.vote.round;
  note('Sign the message in your wallet…');
  try {
    const signature = await signText(data.vote.message.replace('{item}', item));
    const r = await fetch('/api/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mint, item, wallet: w.address, round, signature }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Vote failed.');
    myVote = item;
    data.vote = { ...j.vote, message: data.vote.message };
    render();
    note('Vote counted. You can change it until the hour ends.', 'ok');
  } catch (e) {
    note(e.message && !/reject|cancel/i.test(e.message) ? e.message : 'Signature cancelled.', 'bad');
  }
}

onWallets(() => { if (picking) showWallets(); });
reconnect().then(load);
setInterval(() => { const l = document.getElementById('left'); if (l && data) l.textContent = left(data.vote.endsAt - Date.now()); if (data && Date.now() > data.vote.endsAt) { myVote = null; load(); } }, 30000);
