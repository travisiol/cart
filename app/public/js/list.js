// Page « List your coin » : CA → mission → wallet de frais. Tout passe par l'API (/api/missions, /api/list).
import { esc } from '/js/wallet.js';

const $ = (s) => document.querySelector(s);
const ca = $('#ca'), coinline = $('#coinline'), s2 = $('#s2'), s3 = $('#s3'), go = $('#go'), err = $('#err');
let mission = null;

// le chariot à droite réagit à chaque étape (petit sursaut, comme dans la tournée de la landing)
const face = $('#face');
let faceNow = 'neutral';
function setFace(f) {
  if (!face || f === faceNow) return;
  faceNow = f;
  face.querySelectorAll('img').forEach((i) => i.classList.toggle('on', i.dataset.f === f));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  face.classList.remove('hop'); void face.offsetWidth; face.classList.add('hop');
}


const isMint = (s) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);

// les missions
fetch('/api/missions').then((r) => r.json()).then(({ missions }) => {
  $('#missions').innerHTML = missions.map((m) => `
    <button class="mis hud" type="button" role="radio" aria-checked="false" data-id="${esc(m.id)}"${m.ready ? '' : ' aria-disabled="true" tabindex="-1"'} data-r>${m.ready ? '' : '<span class="soon">Opens soon</span>'}
      <h3>${esc(m.name)}</h3><p>${esc(m.line)}</p>
      <small>${m.items.slice(0, 3).map((i) => esc(i.title)).join(' · ')}</small>
    </button>`).join('');
  if (window.cartReveal) window.cartReveal($('#missions'));
});
$('#missions').addEventListener('click', (e) => {
  const b = e.target.closest('.mis');
  if (!b || b.getAttribute('aria-disabled') === 'true') return;
  mission = b.dataset.id;
  setFace('target');
  document.querySelectorAll('.mis').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
  s3.classList.remove('wait');
  go.disabled = false;
});

// le CA : on affiche le coin dès qu'il est reconnu
let t = 0;
ca.addEventListener('input', () => {
  clearTimeout(t);
  err.textContent = '';
  const v = ca.value.trim();
  if (!isMint(v)) { coinline.textContent = v ? 'Keep going, a Solana address is 32 to 44 characters.' : ''; s2.classList.add('wait'); setFace('neutral'); return; }
  coinline.textContent = 'Looking it up…';
  t = setTimeout(async () => {
    try {
      const r = await fetch('https://lite-api.jup.ag/tokens/v2/search?query=' + v);
      const tok = (await r.json()).find((x) => x.id === v);
      coinline.innerHTML = tok
        ? `${tok.icon ? `<img src="${esc(tok.icon)}" alt="">` : ''}<span><b>${esc(tok.name)}</b><br>$${esc(tok.symbol)}</span>`
        : 'Address looks right. We\'ll check it when you list.';
    } catch { coinline.textContent = 'Address looks right. We\'ll check it when you list.'; }
    s2.classList.remove('wait');
    if (!mission) setFace('money');
  }, 300);
});

go.addEventListener('click', async () => {
  err.textContent = ''; err.classList.remove('ok');
  go.disabled = true;
  go.firstChild.textContent = 'Listing…';
  try {
    const r = await fetch('/api/list', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mint: ca.value.trim(), mission }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
    $('#fw').textContent = j.coin.feeWallet;
    $('#coinlink').href = '/coin/' + j.coin.mint;
    err.classList.toggle('ok', !j.created);
    if (!j.created) err.textContent = 'This coin was already listed. Here is its fee wallet. Until its fees are routed to Cart, its mission follows your latest pick.';
    $('#result').classList.add('on');
    setFace('happy');
    $('#result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  } catch (e) {
    err.textContent = e.message;
    setFace('neutral');
  } finally {
    go.disabled = false;
    go.firstChild.textContent = 'List this coin';
  }
});

$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#fw').textContent); $('#copy').textContent = 'Copied'; setTimeout(() => ($('#copy').textContent = 'Copy'), 1600); } catch {}
});
