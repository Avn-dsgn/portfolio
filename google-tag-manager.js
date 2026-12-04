// Preserve the previously installed GTM container; no Google request without consent.
(function (w, d) {
  if (!w.AvnConsent || !w.AvnConsent.allowed() || w.__avnGtmMQHQG6BZInitialized) return;
  w.__avnGtmMQHQG6BZInitialized = true;
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
  w.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  w.gtag('js', new Date());
  var src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MQHQG6BZ';
  if (Array.from(d.scripts).some(function (script) { return script.src === src; })) return;
  var script = d.createElement('script');
  script.async = true;
  script.src = src;
  d.head.appendChild(script);
})(window, document);
