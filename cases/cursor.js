(() => {
  const media = matchMedia('(min-width: 1280px) and (hover: hover) and (pointer: fine)');
  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<img class="cursor-arrow" src="../assets/ui/dark/cursor.svg" width="16.2" height="17.9" alt="">';
  document.body.append(cursor);
  const sync = () => {
    document.documentElement.classList.toggle('has-custom-cursor', media.matches);
    cursor.classList.remove('is-visible');
  };
  sync();
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !media.matches) return;
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    cursor.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) cursor.classList.remove('is-visible');
  });
  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));
  media.addEventListener('change', sync);
})();
