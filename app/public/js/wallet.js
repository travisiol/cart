// Cart : connexion des wallets Solana par le « Wallet Standard » (Phantom, Solflare, Backpack ; Ledger via Phantom ou Solflare),
// sans bibliothèque. Repris de Shiny (play.js).

const wallets = [];
const listeners = new Set();
const reg = { register: (...ws) => { ws.forEach((w) => { if (!wallets.includes(w)) wallets.push(w); }); listeners.forEach((f) => f()); return () => {}; } };
window.addEventListener('wallet-standard:register-wallet', (e) => { try { e.detail(reg); } catch {} });
window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: reg }));

export const onWallets = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const usable = () => wallets.filter((w) => w.features && w.features['standard:connect'] && (w.chains || []).some((c) => c.startsWith('solana:')));
export const CHAIN = 'solana:mainnet';

let wallet = null, account = null;
export const current = () => (account ? { wallet, account, address: account.address } : null);

export async function connect(w) {
  const { accounts } = await w.features['standard:connect'].connect();
  const acc = (accounts || w.accounts || []).find((a) => (a.chains || []).some((c) => c.startsWith('solana:'))) || (accounts || [])[0];
  if (!acc) throw new Error('No Solana account in this wallet');
  wallet = w; account = acc;
  try { localStorage.setItem('cart-wallet', w.name); } catch {}
  listeners.forEach((f) => f());
  return current();
}
export function disconnect() { wallet = null; account = null; try { localStorage.removeItem('cart-wallet'); } catch {} listeners.forEach((f) => f()); }

/** Reconnexion silencieuse au wallet de la dernière visite (si le wallet l'autorise sans fenêtre). */
export async function reconnect() {
  let name; try { name = localStorage.getItem('cart-wallet'); } catch {}
  const w = name && usable().find((x) => x.name === name);
  if (!w) return null;
  try { const { accounts } = await w.features['standard:connect'].connect({ silent: true }); if (accounts && accounts[0]) { wallet = w; account = accounts[0]; listeners.forEach((f) => f()); } } catch {}
  return current();
}

// ---------- base58
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function b58(bytes) {
  let n = 0n; for (const b of bytes) n = n * 256n + BigInt(b);
  let out = ''; while (n > 0n) { out = B58[Number(n % 58n)] + out; n /= 58n; }
  for (const b of bytes) { if (b === 0) out = '1' + out; else break; }
  return out;
}
export const short = (a) => a.slice(0, 4) + '…' + a.slice(-4);
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Signe un message texte (aucune transaction). Renvoie la signature en base58. */
export async function signText(text) {
  const f = wallet && wallet.features['solana:signMessage'];
  if (!f) throw new Error('This wallet cannot sign messages');
  const [out] = await f.signMessage({ account, message: new TextEncoder().encode(text) });
  return b58(out.signature);
}

/** Signe une transaction sans l'envoyer (le serveur ajoute sa signature puis l'envoie). Renvoie les octets signés. */
export async function signTx(bytes) {
  const f = wallet && wallet.features['solana:signTransaction'];
  if (!f) throw new Error('This wallet cannot sign transactions');
  const [out] = await f.signTransaction({ account, chain: CHAIN, transaction: bytes });
  return out.signedTransaction;
}

/** Signe et envoie une transaction préparée par le serveur (octets). Renvoie la signature en base58. */
export async function signAndSend(bytes) {
  const f = wallet && wallet.features['solana:signAndSendTransaction'];
  if (!f) throw new Error('This wallet cannot send transactions');
  const [out] = await f.signAndSendTransaction({ account, chain: CHAIN, transaction: bytes });
  return b58(out.signature);
}
