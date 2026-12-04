// Shared Google Tag Manager loader. Container tags are managed in GTM.
(function (w, d) {
  if (w.__avnGtmMQHQG6BZInitialized) return;
  w.__avnGtmMQHQG6BZInitialized = true;
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
  w.gtag('js', new Date());

  var src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MQHQG6BZ';
  for (var i = 0; i < d.scripts.length; i++) {
    if (d.scripts[i].src === src) return;
  }
  var script = d.createElement('script');
  script.async = true;
  script.src = src;
  var first = d.getElementsByTagName('script')[0];
  first.parentNode.insertBefore(script, first);
})(window, document);
