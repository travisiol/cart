// Apparitions des pages List, Coin et Docs : le titre monte à l'arrivée, puis chaque bloc [data-r] glisse en place
// quand il entre à l'écran (décalage de 60 ms entre voisins). Rien ne bouge si l'utilisateur a demandé moins d'animations.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (calm || !('IntersectionObserver' in window)) return;
  root.classList.add('rv-on');

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  window.cartReveal = function (scope) {
    var els = [].slice.call((scope || document).querySelectorAll('[data-r]:not(.in)'));
    els.forEach(function (el) {
      // les voisins d'un même parent arrivent l'un après l'autre
      var sib = [].slice.call(el.parentElement.children).filter(function (x) { return x.hasAttribute('data-r'); });
      el.style.setProperty('--d', Math.min(sib.indexOf(el), 8) * 60 + 'ms');
      io.observe(el);
    });
  };

  // compteurs : de 0 à leur valeur en 700 ms, à leur arrivée
  window.cartCount = function (scope) {
    [].slice.call((scope || document).querySelectorAll('[data-count]')).forEach(function (el) {
      var to = Number(el.getAttribute('data-count')) || 0;
      if (!to) return;
      var t0 = performance.now();
      el.textContent = '0';
      (function step(t) {
        var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
        el.textContent = String(Math.round(to * e));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  };

  var go = function () {
    var h = document.querySelector('.page h1');
    if (h) requestAnimationFrame(function () { h.classList.add('in'); });
    window.cartReveal();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
