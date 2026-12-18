// Minimal controls for the archived markup. No original third-party scripts.
const one = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
document.addEventListener('click', event => {
  const a = event.target.closest('a');
  if (a) event.preventDefault();
  const dropdown = event.target.closest('.dropdown-toggle')?.nextElementSibling;
  all('.dropdown-menu.show').forEach(menu => { if (menu !== dropdown) menu.classList.remove('show'); });
  if (dropdown) dropdown.classList.toggle('show');
  if (event.target.closest('.navbar-toggler')) one('.offcanvas')?.classList.add('show');
  if (event.target.closest('.btn-close') || (a && !dropdown)) one('.offcanvas')?.classList.remove('show');
  if (a?.hasAttribute('data-locked')) {
    if (parent !== window) parent.postMessage('archive-warning','*');
    else {
      const warning = document.createElement('dialog');
      warning.textContent = 'В архиве доступна только главная страница';
      const close = document.createElement('button');
      close.textContent = 'Продолжить просмотр';
      close.onclick = () => warning.close();
      warning.onclose = () => warning.remove();
      warning.append(close);
      warning.id = 'standalone-warning';
      document.body.append(warning);
      warning.showModal();
    }
  } else if (a?.hash) document.getElementById(a.hash.slice(1))?.scrollIntoView();

  if (event.target.closest('.scroll-to-top')) window.scrollTo(0,0);
  if (event.target.closest('[data-winter-notes]')) one('#winter-notes')?.showModal();
  if (event.target.closest('dialog form button')) {
    event.preventDefault();
    event.target.closest('dialog').close();
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    all('[data-filter]').forEach(el => el.classList.toggle('active', el === filter));
    all('.isotope-container > *').forEach(el => el.hidden = !el.matches(filter.dataset.filter));
  }
  const arrow = event.target.closest('.main-slider-button-prev,.main-slider-button-next');
  if (arrow) {
    const row = one('#testimonial .swiper-wrapper');
    if (!row) return;
    const step = arrow.classList.contains('main-slider-button-next') ? 1 : -1;
    const count = row.children.length;
    row.scrollTo({left: ((Math.round(row.scrollLeft / row.clientWidth) + step + count) % count) * row.clientWidth,behavior:'smooth'});
  }
});
all('[data-count]').forEach(el => el.textContent = el.dataset.count);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !one('dialog[open]')) parent.postMessage('archive-close','*');
});

all('.experience-header').forEach(header => {
  const block = header.closest('.experience-block');
  const content = block?.querySelector('.experience-content');
  if (!content) return;
  header.setAttribute('role','button');
  header.tabIndex = 0;
  header.style.cursor = 'pointer';
  header.setAttribute('aria-expanded',String(block.classList.contains('active')));
  header.onclick = () => {
    const open = block.classList.toggle('active');
    header.setAttribute('aria-expanded',String(open));
    content.style.maxHeight = open ? content.scrollHeight + 'px' : '0px';
  };
  header.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      header.click();
    }
  };
});
