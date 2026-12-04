// The original counter, gated by the shared explicit consent controller.
(function (w, d) {
  'use strict';
  if (!w.AvnConsent || !w.AvnConsent.allowed() || w.__avnMetrika114870667Initialized) return;
  w.__avnMetrika114870667Initialized = true;
  w.disableYaCounter114870667 = false;
  w.ym = w.ym || function () { (w.ym.a = w.ym.a || []).push(arguments); };
  w.ym.l = +new Date();
  var src = 'https://mc.yandex.ru/metrika/tag.js?id=114870667';
  if (!Array.from(d.scripts).some(function (script) { return script.src === src; })) {
    var script = d.createElement('script');
    script.async = true;
    script.src = src;
    d.head.appendChild(script);
  }
  w.ym(114870667, 'init', { ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer', referrer: d.referrer, url: w.location.href, accurateTrackBounce: true, trackLinks: true });

  // Current pages use document navigation. Also cover future History API routes;
  // hashes are in-page anchors/category tabs, not additional page views.
  var previous = w.location.href;
  var route = w.location.pathname + w.location.search;
  function trackRoute() {
    var next = w.location.pathname + w.location.search;
    if (!w.AvnConsent.allowed() || next === route) return;
    route = next;
    w.ym(114870667, 'hit', w.location.href, { referer: previous, title: d.title });
    previous = w.location.href;
  }
  ['pushState', 'replaceState'].forEach(function (method) {
    var original = w.history[method];
    w.history[method] = function () {
      var result = original.apply(this, arguments);
      w.setTimeout(trackRoute, 0);
      return result;
    };
  });
  w.addEventListener('popstate', trackRoute);
})(window, document);
