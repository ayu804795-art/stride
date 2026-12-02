(() => {
  const supported = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const layer = document.createElement('div');
  layer.className = 'site-cursor';
  layer.hidden = true;
  layer.setAttribute('aria-hidden', 'true');

  const trail = Array.from({ length: 6 }, (_, i) => {
    const node = document.createElement('span');
    node.className = 'site-cursor-dot';
    node.style.width = node.style.height = (21 - i * 3) + 'px';
    layer.append(node);
    return { node, x: 0, y: 0, opacity: .6 - i * .085 };
  });

  const head = document.createElement('span');
  head.className = 'site-cursor-head';
  layer.append(head);
  document.body.append(layer);

  let pointer;
  let inDemo = false;
  let frame = 0;
  let lastTime = 0;

  function place(node, { x, y }) {
    node.style.transform = `translate(${x}px, ${y}px)`;
  }

  function stopTrail() {
    inDemo = false;
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    layer.classList.remove('is-demo');
  }

  function hide() {
    pointer = undefined;
    stopTrail();
    layer.hidden = true;
    root.classList.remove('has-site-cursor');
  }

  function animate(time) {
    frame = 0;
    const ease = 1 - Math.exp(-(lastTime ? time - lastTime : 16.7) / 32);
    lastTime = time;
    let target = pointer;
    let moving = false;
    let previousOpacity = 1;
    for (const dot of trail) {
      dot.x += (target.x - dot.x) * ease;
      dot.y += (target.y - dot.y) * ease;
      const distance = Math.hypot(pointer.x - dot.x, pointer.y - dot.y);
      const opacity = Math.min(previousOpacity * .85, Math.min(1, distance / 14) * dot.opacity);
      dot.node.style.opacity = opacity;
      previousOpacity = opacity;
      moving ||= distance > .2;
      place(dot.node, dot);
      target = dot;
    }

    if (moving) frame = requestAnimationFrame(animate);
    else {
      lastTime = 0;
      trail.forEach(dot => { dot.node.style.opacity = 0; });
    }
  }

  function update() {
    if (!pointer) return;
    const target = document.elementFromPoint(pointer.x, pointer.y);
    if (!target) {
      hide();
      return;
    }

    place(head, pointer);
    layer.hidden = false;
    root.classList.add('has-site-cursor');
    if (!target.closest('[data-cursor-demo]')) {
      stopTrail();
      return;
    }

    if (!inDemo) {
      for (const dot of trail) {
        dot.x = pointer.x;
        dot.y = pointer.y;
        dot.node.style.opacity = 0;
        place(dot.node, dot);
      }
      inDemo = true;
      layer.classList.add('is-demo');
    }
    if (!frame) frame = requestAnimationFrame(animate);
  }

  document.addEventListener('pointermove', event => {
    if (!supported.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    update();
  }, { passive: true });
  root.addEventListener('pointerleave', hide);
  document.addEventListener('pointercancel', hide);
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') hide();
  });
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  supported.addEventListener('change', hide);
})();
