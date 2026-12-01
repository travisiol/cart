import type { Metadata } from "next";

export const metadata: Metadata = { title: "Not on the shelf — Cart", robots: { index: false } };

/** La 404 de Cart : même DA que le site (base.css + pages.css), le chariot qui cherche, deux chemins pour repartir. */
export default function NotFound() {
  return (
    <>
      <link rel="icon" href="/img/favicon.png" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap" precedence="default" />
      <link rel="stylesheet" href="/css/base.css?v=1" precedence="default" />
      <link rel="stylesheet" href="/css/pages.css?v=12" precedence="default" />
      <header className="nav solid">
        <a className="brand" href="/"><img src="/img/logo-64.png" alt="" />CART</a>
        <nav aria-label="Sections"><a href="/#run">The run</a><a href="/coins">Coins</a><a href="/orders">Receipts</a><a href="/docs">Docs</a></nav>
        <a className="btn sm" href="/list">List your coin</a>
      </header>
      <main className="page lost">
        <div className="wrap">
          <div className="lostgrid">
            <div>
              <h1>NOT ON <span className="w">THE SHELF.</span></h1>
              <p className="intro">The agent looked everywhere. This page doesn't exist, or the link is wrong. If you pasted a coin address, check it and try again.</p>
              <div className="row">
                <a className="btn" href="/">Back to Cart</a>
                <a className="btn ghost" href="/orders">See the receipts</a>
              </div>
            </div>
            <img className="lostcart" src="/img/cart-target.webp" alt="" width={409} height={462} />
          </div>
        </div>
      </main>
      <footer>
        <div className="wrap">
          <a className="brand" href="/" style={{ fontSize: 20 }}><img src="/img/logo-64.png" alt="" style={{ width: 26, height: 26 }} />CART</a>
          <span><a href="/coins">Coins</a> · <a href="/orders">Receipts</a> · <a href="/docs">How Cart works</a> · Error 404. Not affiliated with Amazon, SP3ND or pump.fun.</span>
        </div>
      </footer>
    </>
  );
}
