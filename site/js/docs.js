// Docs : le sommaire qui suit la lecture (l'état de l'agent est dans status.js).
(function () {
  // sommaire : la section lue est surlignée
  var links = [].slice.call(document.querySelectorAll('.toc a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); var a = map[e.target.id]; if (a) a.classList.add('on'); }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });

  // « One hour of the agent » : le chariot à droite change d'expression avec l'étape lue
  var face = document.getElementById('hface'), cur = 'neutral';
  var steps = [].slice.call(document.querySelectorAll('#hourflow li'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      steps.forEach(function (li) { li.classList.toggle('now', li === e.target); });
      var f = e.target.getAttribute('data-f');
      if (!face || f === cur) return;
      cur = f;
      [].forEach.call(face.querySelectorAll('img'), function (i) { i.classList.toggle('on', i.getAttribute('data-f') === f); });
      if (!calm) { face.classList.remove('hop'); void face.offsetWidth; face.classList.add('hop'); }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  steps.forEach(function (li) { io2.observe(li); });

  // 99 % et 1 % comptent à leur arrivée
  var money = document.getElementById('money');
  if (money && window.cartCount && !calm) {
    var io3 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { window.cartCount(money); io3.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' });
    io3.observe(money);
  }
})();
