(() => {
  const timers = Array.from(document.querySelectorAll('.bx-timer-run'),
    el => ({node: el.querySelector('b'), start: Number(el.dataset.start)}));
  const started = Date.now();
  const pad = n => String(n).padStart(2, '0');
  let timeout;
  function tick() {
    clearTimeout(timeout);
    if (document.hidden || !timers.length) return;
    const elapsed = Date.now() - started;
    for (const {node, start} of timers) {
      const seconds = start + Math.floor(elapsed / 1000);
      const hours = Math.floor(seconds / 3600);
      node.textContent = (hours ? hours + ':' : '') + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60);
    }
    timeout = setTimeout(tick, 1000 - elapsed % 1000);
  }
  document.addEventListener('visibilitychange', tick);
  tick();
})();
