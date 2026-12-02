(() => {
  const heading = document.querySelector('[data-scramble]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*+=?';
  let letterCount = 0;
  let frame = 0;

  const parts = Array.from(heading.querySelectorAll('.scramble-part'), part => {
    const text = part.textContent;
    const source = document.createElement('span');
    source.textContent = text;
    const preview = document.createElement('span');
    preview.className = 'scramble-preview';
    preview.setAttribute('aria-hidden', 'true');
    preview.hidden = true;
    part.replaceChildren(source, preview);

    const letters = Array.from(text, char => ({
      char, index: /\s/u.test(char) ? -1 : letterCount++,
    }));
    return { source, preview, letters };
  });

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const { source, preview } of parts) {
      source.style.color = '';
      preview.hidden = true;
    }
  }

  function start() {
    stop();
    if (reducedMotion.matches) return;

    const startTime = performance.now();
    let nextUpdate = 0;
    function render(time) {
      const elapsed = time - startTime;
      const resolved = Math.max(0, Math.floor((elapsed - 100) / 42));
      if (resolved >= letterCount) {
        stop();
        return;
      }

      if (elapsed >= nextUpdate) {
        for (const { source, preview, letters } of parts) {
          source.style.color = 'transparent';
          preview.textContent = letters.map(({ char, index }) => {
            if (index < resolved) return char;
            let substitute = alphabet[Math.floor(Math.random() * alphabet.length)];
            if (substitute === char) substitute = alphabet[(alphabet.indexOf(char) + 1) % alphabet.length];
            return substitute;
          }).join('');
          preview.hidden = false;
        }
        nextUpdate = elapsed + 33;
      }
      frame = requestAnimationFrame(render);
    }
    render(startTime);
  }

  heading.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') start();
  });
  heading.addEventListener('focus', () => {
    if (heading.matches(':focus-visible')) start();
  });
  reducedMotion.addEventListener('change', stop);
})();
