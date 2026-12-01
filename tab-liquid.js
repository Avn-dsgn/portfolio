(() => {
  const tabs = document.querySelector('.tabs');
  if (!tabs?.classList.contains('has-tabs')) return;
  const buttons = [...tabs.querySelectorAll('button[data-category]')];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (tag, attributes = {}) => {
    const element = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  };
  const base = svg('svg', { class: 'tab-liquid-base', 'aria-hidden': 'true', preserveAspectRatio: 'none' });
  const layer = document.createElement('div');
  layer.className = 'tab-liquid';
  layer.setAttribute('aria-hidden', 'true');
  const canvas = svg('svg', { 'aria-hidden': 'true', preserveAspectRatio: 'none' });
  const mobileClip = svg('clipPath', { id: 'tab-mobile-capsules', clipPathUnits: 'userSpaceOnUse' });
  const definitions = svg('defs');
  definitions.append(mobileClip);
  const fill = svg('rect', { fill: '#4577ff' });
  canvas.append(definitions, fill);
  layer.append(canvas);
  tabs.prepend(base, layer);
  tabs.classList.add('is-liquid');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  const mix = (a, b, t) => a + (b - a) * t;
  let pills = [];
  let active = Math.max(0, buttons.findIndex(button => button.getAttribute('aria-selected') === 'true'));
  let current = null, animation = null, frame = 0;

  function measure() {
    const parent = tabs.getBoundingClientRect();
    // Fractional CSS pixels matter here: rounding the viewBox shifts the blue inset.
    const viewBox = `0 0 ${parent.width} ${parent.height}`;
    base.setAttribute('viewBox', viewBox);
    canvas.setAttribute('viewBox', viewBox);
    const tabUnit = parseFloat(getComputedStyle(tabs).getPropertyValue('--tab-u')) || 1;
    pills = buttons.map(button => {
      const rect = button.getBoundingClientRect();
      const inset = innerWidth < 600 ? 2 : 2 * tabUnit;
      const outer = { x: rect.left - parent.left, y: rect.top - parent.top, w: rect.width, h: rect.height };
      return { x: outer.x + inset, y: outer.y + inset, w: outer.w - 2 * inset,
        h: outer.h - 2 * inset, outer };
    });
    base.replaceChildren();
    mobileClip.replaceChildren();
    if (innerWidth < 600) for (const { outer } of pills) {
      base.append(svg('rect', { x: outer.x, y: outer.y, width: outer.w, height: outer.h,
        rx: outer.h / 2, fill: '#fff' }));
      mobileClip.append(svg('rect', { x: outer.x, y: outer.y, width: outer.w, height: outer.h,
        rx: outer.h / 2 }));
    }
    if (innerWidth < 600) fill.setAttribute('clip-path', 'url(#tab-mobile-capsules)');
    else fill.removeAttribute('clip-path');
  }

  function paintShape(shape) {
    current = shape;
    fill.setAttribute('x', shape.x);
    fill.setAttribute('y', shape.y);
    fill.setAttribute('width', Math.max(0, shape.w));
    fill.setAttribute('height', Math.max(0, shape.h));
    fill.setAttribute('rx', Math.min(shape.h / 2, shape.w / 2));
    buttons.forEach((button, i) => {
      const pill = pills[i];
      const overlap = Math.max(0, Math.min(shape.x + shape.w, pill.x + pill.w) - Math.max(shape.x, pill.x));
      const sameRow = Math.abs(shape.y + shape.h / 2 - (pill.y + pill.h / 2)) < pill.h * .38;
      button.classList.toggle('liquid-text', sameRow && overlap > pill.w * .55);
    });
  }

  function settle(index) {
    active = index;
    animation = null;
    paintShape({ ...pills[index] });
  }

  function tick(now) {
    if (!animation) return;
    const { from, to, started, duration, index, differentRow } = animation;
    const p = clamp((now - started) / duration);
    let shape;
    if (differentRow) {
      // Mobile rows have no connector; carry one continuous elastic capsule
      // across the small gap instead of shrinking to a dot and teleporting.
      const t = ease(p);
      // At the row crossing the paint gathers into a compact droplet;
      // a full-width capsule would render as two unrelated horizontal stripes.
      const stretch = 1 - .82 * Math.sin(Math.PI * p);
      const width = mix(from.w, to.w, t) * stretch;
      const cx = mix(from.x + from.w / 2, to.x + to.w / 2, t);
      const height = mix(from.h, to.h, t) * (1 - .32 * Math.sin(Math.PI * p));
      const cy = mix(from.y + from.h / 2, to.y + to.h / 2, t);
      shape = { x: cx - width / 2, y: cy - height / 2, w: width, h: height };
    } else {
      // Leading edge flows first; the trailing edge follows through the
      // existing waist, whose exact silhouette clips the fluid in CSS.
      const rightward = to.x + to.w / 2 >= from.x + from.w / 2;
      const lead = ease(p / .78);
      const tail = ease((p - .2) / .8);
      const left = rightward ? mix(from.x, to.x, tail) : mix(from.x, to.x, lead);
      const right = rightward ? mix(from.x + from.w, to.x + to.w, lead)
        : mix(from.x + from.w, to.x + to.w, tail);
      shape = { x: left, y: mix(from.y, to.y, ease(p)),
        w: Math.max(2, right - left), h: mix(from.h, to.h, ease(p)) };
    }
    paintShape(shape);
    if (p < 1) frame = requestAnimationFrame(tick);
    else { frame = 0; settle(index); }
  }

  function flow(index) {
    if (index < 0 || index >= pills.length) return;
    if (frame) cancelAnimationFrame(frame);
    if (reduced.matches) { settle(index); return; }
    if (!animation && active === index) return;
    const from = { ...current };
    const to = pills[index];
    const differentRow = Math.abs(from.y + from.h / 2 - (to.y + to.h / 2)) > to.h / 2;
    const distance = Math.abs(from.x + from.w / 2 - (to.x + to.w / 2));
    animation = { index, from, to, differentRow, started: performance.now(),
      duration: differentRow ? 520 : Math.min(590, 385 + distance * .32) };
    frame = requestAnimationFrame(tick);
  }

  measure();
  settle(active);
  tabs.addEventListener('tabflow', event => flow(buttons.findIndex(button => button.dataset.category === event.detail.to)));
  window.addEventListener('resize', () => {
    if (frame) cancelAnimationFrame(frame);
    animation = null;
    measure();
    settle(Math.max(0, buttons.findIndex(button => button.getAttribute('aria-selected') === 'true')));
  }, { passive: true });
  reduced.addEventListener('change', () => {
    if (reduced.matches && animation) { cancelAnimationFrame(frame); settle(animation.index); }
  });
})();
