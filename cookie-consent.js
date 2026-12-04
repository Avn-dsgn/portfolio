// One consent controller, shared by static pages and the older React entrypoints.
(function (w, d) {
  'use strict';
  if (w.AvnConsent) return;
  var key = 'avn.analytics-consent.v1';
  var denialMarker = '|avn-analytics-denied-v1|';
  var choice = readChoice();
  var started = false;
  var panel, status, returnFocus;
  var channel;
  try { channel = new w.BroadcastChannel(key); } catch (_) { /* Storage events remain the normal fallback. */ }
  w.disableYaCounter114870667 = choice !== 'accepted';

  function readChoice() {
    if (typeof w.name === 'string' && w.name.indexOf(denialMarker) !== -1) return 'declined';
    // A session-only refusal is a fallback if localStorage becomes read-only.
    if (/(?:^|;\s*)avn_analytics_denied=1(?:;|$)/.test(d.cookie)) return 'declined';
    try {
      var raw = w.localStorage.getItem(key);
      var value = JSON.parse(raw);
      // Never restore a grant from storage that has become read-only: a later
      // withdrawal must be able to replace it. Explicit consent still works in memory.
      if (value && value.choice === 'accepted') w.localStorage.setItem(key, raw);
      return value && value.version === 1 && /^(accepted|declined)$/.test(value.choice) ? value.choice : null;
    } catch (_) { return null; }
  }
  function rememberInTab(next) {
    var name = typeof w.name === 'string' ? w.name : '';
    w.name = name.split(denialMarker).join('') + (next === 'declined' ? denialMarker : '');
  }
  function allowed() { return choice === 'accepted'; }
  function cleanAnalyticsStorage() {
    // Only analytics namespaces; never clear other site preferences.
    [function () { return w.localStorage; }, function () { return w.sessionStorage; }].forEach(function (getStore) {
      try {
        var storage = getStore();
        Object.keys(storage).forEach(function (name) {
          if (/^_ym/.test(name) || /^_ga(?:_|$)/.test(name) || /^_gid$|^_gat(?:_|$)|^_gcl_/.test(name)) storage.removeItem(name);
        });
      } catch (_) { /* Storage can be disabled by the browser. */ }
    });
    var names = d.cookie.split(';').map(function (cookie) { return cookie.trim().split('=')[0]; });
    var domains = ['', w.location.hostname, '.' + w.location.hostname];
    var labels = w.location.hostname.split('.');
    for (var i = 1; i < labels.length - 1; i++) domains.push('.' + labels.slice(i).join('.'));
    var paths = ['/'];
    var parts = w.location.pathname.split('/');
    for (var j = 1; j < parts.length; j++) {
      var prefix = parts.slice(0, j + 1).join('/');
      paths.push(prefix, prefix + '/');
    }
    names.filter(function (name) { return /^_ym/.test(name) || /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)|^_gcl_/.test(name); }).forEach(function (name) {
      domains.forEach(function (domain) {
        paths.forEach(function (p) {
          d.cookie = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=' + p + (domain ? '; domain=' + domain : '') + '; SameSite=Lax';
        });
      });
    });
  }
  function load(src, id) {
    if (!allowed() || d.getElementById(id)) return;
    var script = d.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    d.head.appendChild(script);
  }
  function start() {
    if (!allowed() || started) return;
    started = true;
    w.disableYaCounter114870667 = false;
    load('/metrika.js?v=consent-1', 'avn-metrika-loader');
    load('/google-tag-manager.js?v=consent-1', 'avn-gtm-loader');
  }
  function stop() {
    w.disableYaCounter114870667 = true;
    // Drop a queued init if the vendor script has not finished loading yet.
    if (w.ym && Array.isArray(w.ym.a)) w.ym.a.length = 0;
    if (w.ym && w.__avnMetrika114870667Initialized) {
      try { w.ym(114870667, 'destruct'); } catch (_) { /* Reload below is the final teardown. */ }
    }
    if (w.gtag) w.gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    d.querySelectorAll('#avn-metrika-loader, #avn-gtm-loader, script[src*="mc.yandex.ru/metrika/"], script[src*="googletagmanager.com/gtm.js"]').forEach(function (script) { script.remove(); });
    cleanAnalyticsStorage();
  }
  function hide() {
    if (!panel) return;
    var hadFocus = panel.contains(d.activeElement);
    panel.hidden = true;
    if (hadFocus && returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
  }
  function choose(next) {
    var wasStarted = started;
    choice = next;
    rememberInTab(next);
    try { w.localStorage.setItem(key, JSON.stringify({ version: 1, choice: next, updatedAt: new Date().toISOString() })); }
    catch (_) {
      if (next === 'declined') {
        try { w.localStorage.removeItem(key); } catch (_) { /* Tab marker and refusal cookie still apply. */ }
      }
    }
    d.cookie = 'avn_analytics_denied=' + (next === 'declined' ? '1' : '') + '; path=/; SameSite=Lax' + (next === 'accepted' ? '; Max-Age=0' : '');
    if (channel) channel.postMessage({ choice: next });
    hide();
    if (allowed()) start();
    else {
      stop();
      // Discard all vendor listeners, timers and pending script execution, including GTM.
      // The persisted refusal is read before any analytics can start in the new document.
      if (wasStarted) w.location.reload();
    }
    if (status) status.textContent = allowed() ? 'Аналитика включена. Решение можно изменить в настройках cookie.' : 'Аналитика отключена.';
  }
  function open() {
    if (!panel) return;
    returnFocus = d.activeElement;
    panel.hidden = false;
    panel.querySelector('[data-consent]').focus({ preventScroll: true });
  }
  w.AvnConsent = { allowed: allowed, open: open };

  function mount() {
    panel = d.createElement('section');
    panel.id = 'avn-cookie-panel';
    panel.className = 'avn-cookie-panel';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'avn-cookie-title');
    panel.setAttribute('data-lenis-prevent', '');
    panel.setAttribute('data-no-trail', '');
    panel.hidden = true;
    panel.innerHTML = '<div class="avn-cookie-heading"><h2 id="avn-cookie-title">Использование cookie</h2><button class="avn-cookie-close" type="button" aria-label="Закрыть настройки cookie" hidden><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5"/></svg></button></div><p>Использую cookie и Яндекс Метрику, чтобы понимать, как посетители пользуются сайтом.</p><a class="avn-cookie-policy" href="/privacy">Политика конфиденциальности</a><div class="avn-cookie-actions"><button type="button" data-consent="accepted">Принять</button><button type="button" data-consent="declined">Отклонить</button></div>';
    d.body.appendChild(panel);
    panel.querySelectorAll('[data-consent]').forEach(function (button) { button.addEventListener('click', function () { choose(button.dataset.consent); }); });
    panel.querySelector('.avn-cookie-close').addEventListener('click', hide);
    d.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-cookie-settings]');
      if (!trigger) return;
      event.preventDefault();
      panel.querySelector('.avn-cookie-close').hidden = !choice;
      open();
    });
    panel.addEventListener('keydown', function (event) { if (event.key === 'Escape' && choice) hide(); });
    status = d.createElement('p');
    status.className = 'avn-consent-status';
    status.setAttribute('role', 'status');
    d.body.appendChild(status);
    if (!choice) panel.hidden = false;
  }
  if (!allowed()) cleanAnalyticsStorage();
  start();
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();

  function synchronize() {
    var next = readChoice();
    if (next === choice) return;
    choice = next;
    if (allowed()) { hide(); start(); }
    else {
      stop();
      if (started) w.location.reload();
      else if (panel) panel.hidden = !!choice;
    }
  }
  w.addEventListener('storage', function (event) { if (event.key === key || event.key === null) synchronize(); });
  w.addEventListener('pageshow', function (event) { if (event.persisted) synchronize(); });
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') synchronize(); });
  if (channel) channel.onmessage = function (event) {
    var next = event.data && event.data.choice;
    if (next !== 'accepted' && next !== 'declined') return;
    rememberInTab(next);
    choice = next;
    if (allowed()) { hide(); start(); }
    else {
      stop();
      if (started) w.location.reload();
      else if (panel) panel.hidden = true;
    }
  };
})(window, document);
