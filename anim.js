// Motion with GSAP (gsap.com). If GSAP does not load, the website works as before.
(function () {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // turn off the simple CSS motion on cards, so the two do not fight
  var css = document.createElement('style');
  css.textContent = '.card,.banner{animation:none!important;transition:none!important}';
  document.head.appendChild(css);

  function find(selector) { return document.querySelectorAll(selector); }
  function enter(items, more) {
    if (!items.length) return;
    var from = { y: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, overwrite: true, clearProps: 'transform,opacity,visibility' };
    for (var key in more) from[key] = more[key];
    gsap.from(items, from);
  }

  // opening: banner, title and text come in one after another
  function hero(delay) {
    enter(find('.banner'), { delay: delay, scale: 0.6, rotation: -6, duration: 1, ease: 'back.out(1.6)' });
    enter(find('.hero h2, .hero p'), { delay: delay + 0.3 });
  }

  // news cards appear while scrolling
  function posts() {
    var cards = find('#posts > *');
    if (!cards.length) return;
    if (!window.ScrollTrigger) return enter(cards);
    ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    gsap.set(cards, { y: 60, autoAlpha: 0 });
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) { gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }); }
    });
  }

  function watch(id, fn, options) {
    var node = document.getElementById(id);
    if (node) new MutationObserver(fn).observe(node, options);
  }
  watch('posts', posts, { childList: true });
  watch('kpis', function () { enter(find('#kpis > *'), { scale: 0.85 }); }, { childList: true });
  watch('chat', function () { enter(find('#chat > *')); }, { childList: true });
  ['home', 'login', 'dash', 'add', 'edit', 'pay', 'fix', 'messages', 'more', 'posts'].forEach(function (name) {
    var view = document.getElementById('v_' + name);
    if (!view) return;
    var hidden = view.classList.contains('hide');
    new MutationObserver(function () {
      var now = view.classList.contains('hide');
      if (now === hidden) return;
      hidden = now;
      if (now) return;
      if (name === 'home') hero(0); else enter(view.querySelectorAll(':scope > .card'));
      if (name === 'home' && window.ScrollTrigger) ScrollTrigger.refresh();
    }).observe(view, { attributes: true, attributeFilter: ['class'] });
  });

  // buttons bounce when tapped
  document.addEventListener('click', function (e) {
    var button = e.target.closest('button');
    if (button) gsap.fromTo(button, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)', clearProps: 'transform' });
  });

  // start after the opening picture
  hero(1.4);
})();
