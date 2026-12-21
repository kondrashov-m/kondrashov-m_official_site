(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // One transparent viewport layer covers the whole site, regardless of scroll position.
  const canvas = document.createElement('canvas');
  canvas.className = 'winter-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const cemetery = document.getElementById('cemetery');
  let width, height, flakes, frame, timer, last = 0;
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  }
  function schedule() {
    // Не вызываем requestAnimationFrame на каждом такте монитора с высокой частотой.
    if (document.hidden || reduced.matches) return;
    timer = setTimeout(() => { frame = requestAnimationFrame(draw); }, 24);
  }
  function draw(t) {
    const dt = Math.min(.08, (t - last) / 1000);
    if (document.hidden) return;
    last = t;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#e2f7ff';
    for (const f of flakes) {
      f.y = (f.y + dt * (14 + f.r * 19)) % height;
      f.x = (f.x + dt * (8 + Math.sin(t/1600 + f.phase)*16)*f.r + width) % width;
      ctx.globalAlpha = (cemetery ? .55 : .39) + .19*Math.sin(t/900 + f.phase);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 2*Math.PI);
      ctx.fill();
    }
    schedule();
  }
  function resize() {
    stop();
    if (!ctx || document.hidden) return;
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    const count = Math.min(380, Math.ceil(width*height/(cemetery ? 2900 : 5350)));
    flakes = Array.from({length: count}, () => ({
      x: Math.random()*width, y: Math.random()*height,
      r: .5 + Math.random()**3 * 1.95, phase: Math.random()*Math.PI*2
    }));
    last = 0;
    draw(performance.now());
  }
  window.addEventListener('resize', () => {
    stop();
    frame = requestAnimationFrame(resize);
  });
  document.addEventListener('visibilitychange', () => {
    stop();
    if (document.hidden || !ctx) return;
    if (!flakes || width !== canvas.clientWidth || height !== canvas.clientHeight) resize();
    else if (!reduced.matches) {
      last = performance.now();
      schedule();
    }
  });
  reduced.addEventListener('change', resize);
  resize();

  // Both the snowflake and its label are part of the same keyboard-accessible button.
  document.addEventListener('click', event => {
    if (event.target.closest('#winter-notes a')) document.getElementById('winter-notes').close();
    const opener = event.target.closest('[data-winter-notes]');
    if (opener) document.getElementById('winter-notes')?.showModal();
  });
  for (const dialog of document.querySelectorAll('dialog.winter-notes, dialog.memory')) {
    dialog.addEventListener('click', e => {
      if (e.target !== dialog || !e.detail) return;
      const b = dialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
    });
  }
  const loading = document.querySelector('.archive-loader');
  if (loading) loading.addEventListener('animationend', e => {
    if (e.target === loading) loading.remove();
  });
  if (!cemetery) return;
  for (const button of document.querySelectorAll('.memory-actions .button')) {
    button.addEventListener('pointermove', e => {
      const b = button.getBoundingClientRect();
      button.style.setProperty('--x', (e.clientX - b.left)+'px');
      button.style.setProperty('--y', (e.clientY - b.top)+'px');
    });
  }
  for (const stone of cemetery.querySelectorAll('.stone')) {
    const story = document.getElementById(stone.getAttribute('aria-controls'));
    stone.addEventListener('click', () => {
      story.showModal();
      if (!reduced.matches) story.animate([
        {opacity:0,transform:'translateY(20px) scale(.96)'},
        {opacity:1,transform:'none'}
      ],{duration:320,easing:'ease-out'});
    });
    if (location.hash === '#' + story.id) {
      history.replaceState(null, '', location.pathname + location.search);
      stone.click();
    }
  }
})();
