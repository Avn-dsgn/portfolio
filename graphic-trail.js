function initGraphicTrail() {
  const config = window.graphicTrailConfig;
  const section = document.querySelector('#home-footer');
  const footer = section?.querySelector('.site-footer');
  if (!config || !section || !footer) return;
  if (section.querySelector('.graphic-trail')) return;

  const enabled = matchMedia(`(min-width: ${config.minWidth}px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`);
  if (!enabled.matches) {
    enabled.addEventListener('change', event => { if (event.matches) initGraphicTrail(); }, { once: true });
    return;
  }

  const names = config.groups.flat();
  const sources = new Map(names.map(name => [name, `./assets/trail/${name}.svg`]));
  // Prime the browser's image cache once; pointer movement never fetches a file.
  const preload = names.map(name => {
    const image = new Image();
    image.src = sources.get(name);
    image.decode().catch(() => {});
    return image;
  });
    const layer = document.createElement('div');
    layer.className = 'graphic-trail home-trail';
    layer.setAttribute('aria-hidden', 'true');
    section.append(layer);
    // Follow the actual curved top of the contact band, rather than its
    // rectangular bounding box. Shapes may reach the edge and are clipped there.
    const regionContext = document.createElement('canvas').getContext('2d');
    let activeRegion;
    function measureRegion() {
      const style = getComputedStyle(footer, '::before');
      const width = parseFloat(style.width), height = parseFloat(style.height);
      if (!width || !height) return;
      const rootBox = section.getBoundingClientRect();
      const footerBox = footer.getBoundingClientRect();
      const left = footerBox.left - rootBox.left + (parseFloat(style.left) || 0);
      const top = footerBox.top - rootBox.top + (parseFloat(style.top) || 0);
      const sx = width / 1503.5, sy = height / 169.196;
      const path = `M${left} 0H${left + width}V${top}C${left + 1036 * sx} ${top + 82 * sy} ${left + 310.5 * sx} ${top + 53 * sy} ${left} ${top}Z`;
      activeRegion = new Path2D(path);
      layer.style.clipPath = `path('${path}')`;
    }
    measureRegion();
    const regionResize = new ResizeObserver(measureRegion);
    regionResize.observe(section);
    regionResize.observe(footer);
    const inIntro = (x, y) => activeRegion && regionContext.isPointInPath(activeRegion, x, y);

    const slots = Array.from({ length: config.maxVisible }, () => {
      const element = document.createElement('img');
      element.alt = '';
      element.decoding = 'async';
      layer.append(element);
      return { element, animation: null, started: 0 };
    });

  let inside = false;
  let previous = null;
  let distance = 0;
  let sequence = 0;
  let lastName = '';
  const random = (low, high) => low + Math.random() * (high - low);

  function pickShape() {
    const group = config.groups[sequence++ % config.groups.length];
    let name = group[Math.floor(Math.random() * group.length)];
    if (name === lastName) name = group[(group.indexOf(name) + 1) % group.length];
    lastName = name;
    return name;
  }

  function spawn(x, y) {
    const size = sequence % 8 === 0 ? config.largeSize : random(...config.size);
    if (!inIntro(x, y)) return;
    const text = section.querySelector('.contacts-content');
    if (text) {
      const textBox = text.getBoundingClientRect();
      const box = layer.getBoundingClientRect();
      const screenX = box.left + x, screenY = box.top + y;
      if (screenX > textBox.left - config.textClearance && screenX < textBox.right + config.textClearance &&
          screenY > textBox.top - config.textClearance && screenY < textBox.bottom + config.textClearance) return;
    }

    const now = performance.now();
    const slot = slots.find(item => !item.animation || item.animation.playState === 'finished') ||
      slots.reduce((oldest, item) => item.started < oldest.started ? item : oldest);
    slot.animation?.cancel();
    slot.started = now;
    const name = pickShape();
    const turn = random(-config.maxTurn, config.maxTurn);
    const driftX = random(-9, 9), driftY = random(-9, 9);
    slot.element.src = sources.get(name);
    slot.element.style.width = `${size.toFixed(1)}px`;
    slot.element.style.height = `${size.toFixed(1)}px`;
    slot.element.style.left = `${x.toFixed(1)}px`;
    slot.element.style.top = `${y.toFixed(1)}px`;
    slot.animation = slot.element.animate([
      { opacity: 0, transform: `translate3d(-50%, -50%, 0) rotate(${turn - 8}deg) scale(.3)`, offset: 0 },
      { opacity: .94, transform: `translate3d(-50%, -50%, 0) rotate(${turn}deg) scale(1)`, offset: .2 },
      { opacity: .88, transform: `translate3d(calc(-50% + ${driftX * .5}px), calc(-50% + ${driftY * .5}px), 0) rotate(${turn + 4}deg) scale(1)`, offset: .65 },
      { opacity: 0, transform: `translate3d(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px), 0) rotate(${turn + 8}deg) scale(.58)`, offset: 1 },
    ], { duration: random(...config.lifetime), easing: 'cubic-bezier(.18,.72,.3,1)', fill: 'none' });
  }

  section.addEventListener('pointerenter', event => {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    const box = layer.getBoundingClientRect();
    if (!inIntro(event.clientX - box.left, event.clientY - box.top)) return;
    inside = true;
    previous = { x: event.clientX, y: event.clientY };
    distance = 0;
  });
  section.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    const x = event.clientX, y = event.clientY;
    const box = layer.getBoundingClientRect();
    if (x < box.left || x > box.right || !inIntro(x - box.left, y - box.top)) {
      if (inside) stop();
      return;
    }
    if (!inside) { inside = true; previous = { x, y }; distance = 0; return; }
    if (!previous) { previous = { x, y }; return; }
    const dx = x - previous.x, dy = y - previous.y;
    const travel = Math.hypot(dx, dy);
    if (!travel) return;
    let next = config.spacing - distance;
    let emitted = 0;
    while (next <= travel && emitted < 3) {
      const pointX = previous.x + dx * next / travel - box.left;
      const pointY = previous.y + dy * next / travel - box.top;
      if (pointX >= 0 && pointY >= 0 && pointX <= box.width && pointY <= box.height) spawn(pointX, pointY);
      next += config.spacing;
      emitted++;
    }
    distance = emitted === 3 ? 0 : (distance + travel) % config.spacing;
    previous = { x, y };
  }, { passive: true });
  function stop() {
    inside = false;
    previous = null;
    distance = 0;
    for (const slot of slots) if (slot.animation?.playState === 'running') slot.animation.playbackRate = 4;
  }
  section.addEventListener('pointerleave', stop);
  enabled.addEventListener('change', event => { if (!event.matches) stop(); });
}

// Keep decorative requests out of the first-screen waterfall.
if ('IntersectionObserver' in window) {
  const section = document.querySelector('#home-footer');
  if (section) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      initGraphicTrail();
    }, { rootMargin: '1200px' });
    observer.observe(section);
  }
} else window.addEventListener('load', initGraphicTrail, { once: true });
