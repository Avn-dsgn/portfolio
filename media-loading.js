// Warm nearby media and likely case navigation without blocking the first screen.
(() => {
  const constrained = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  const idle = fn => 'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 180);
  let observer;
  function prepareImages() {
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const image = entry.target;
        image.fetchPriority = 'low';
        image.loading = 'eager';
        image.decode?.().catch(() => {});
        observer.unobserve(image);
      }
    }, { rootMargin: constrained ? '500px' : '2400px' });
    observe();
    // Finish the current gallery in small low-priority batches while its text is read.
    // This also prepares the last identity cards before a fast scroll reaches them.
    if (!constrained) {
      const collection = document.querySelector('.case-gallery') || document.querySelector('#works');
      const images = Array.from(collection?.querySelectorAll('img') || []);
      Promise.all(images.slice(0, 2).map(image => image.decode().catch(() => {}))).then(() => idle(async () => {
        const remaining = images.filter(image => image.loading === 'lazy');
        for (let i = 0; i < remaining.length; i += 2) {
          await Promise.all(remaining.slice(i, i + 2).map(image => {
            image.fetchPriority = 'low';
            image.loading = 'eager';
            return image.decode().catch(() => {});
          }));
        }
      }));
    }
    const works = document.querySelector('#works');
    if (works) new MutationObserver(observe).observe(works, { childList: true, subtree: true });
  }
  function observe() {
    document.querySelectorAll('img[loading="lazy"]').forEach(image => observer.observe(image));
  }
  if (document.querySelector('#site-loader') && !document.documentElement.classList.contains('is-ready')) document.addEventListener('avn:hero-ready', prepareImages, { once: true });
  else prepareImages();

  const prepared = new Set();
  const pending = [];
  let running = false;
  async function warmCase(href) {
    try {
      const response = await fetch(href, { credentials: 'same-origin', priority: 'low' });
      if (!response.ok) return;
      // Parse only the head: detached body images/iframes must not start extra requests.
      const text = await response.text();
      const head = text.match(/^[\s\S]*?<\/head\s*>/i)?.[0] || '';
      const html = new DOMParser().parseFromString(head, 'text/html');
      const images = Array.from(html.querySelectorAll('link[rel="preload"][as="image"]')).slice(0, innerWidth < 600 ? 1 : 2);
      await Promise.all(images.map(async source => {
        const image = new Image();
        image.fetchPriority = 'low';
        const srcset = source.getAttribute('imagesrcset');
        if (srcset) {
          image.sizes = source.getAttribute('imagesizes') || '100vw';
          image.srcset = srcset;
        }
        image.src = new URL(source.getAttribute('href'), response.url).href;
        await image.decode().catch(() => {});
      }));
    } catch (_) { /* Navigation keeps its normal network fallback. */ }
  }
  async function pump() {
    if (running) return;
    running = true;
    while (pending.length && !document.hidden) await warmCase(pending.shift());
    running = false;
  }
  function intend(event) {
    if (constrained) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.origin !== location.origin || !/\/cases\/[^/]+\/?$/.test(link.pathname)) return;
    const href = link.href;
    if (prepared.has(href)) return;
    prepared.add(href);
    pending.push(href);
    idle(pump);
  }
  document.addEventListener('pointerover', intend, { passive: true });
  document.addEventListener('focusin', intend);
  document.addEventListener('touchstart', intend, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && pending.length) idle(pump); });
})();
