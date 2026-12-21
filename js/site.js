(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  async function loadFragment(name) {
    const slot = document.getElementById(name + '-placeholder');
    if (!slot) return;
    try {
      const response = await fetch('/' + name + '.html', {cache: 'no-cache'});
      if (!response.ok) throw new Error(response.statusText);
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      for (const element of template.content.querySelectorAll('[href], [src]')) {
        const attr = element.hasAttribute('href') ? 'href' : 'src';
        const value = element.getAttribute(attr);
        if (value && !value.startsWith('#')) element[attr] = new URL(value, response.url).href;
      }
      slot.replaceChildren(template.content);
      const current = location.pathname === '/' ? '/index.html' : location.pathname;
      for (const link of slot.querySelectorAll('#header-nav .nav-link')) {
        link.classList.toggle('active', link.pathname === current && !link.getAttribute('href').startsWith('#') && !link.hash);
      }
    } catch (error) {
      console.warn('Не удалось обновить ' + name, error);
    }
  }

  function startCounters() {
    const section = document.getElementById('counter');
    if (!section || reduced.matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const counters = Array.from(section.querySelectorAll('[data-count]'),
        node => ({node, target: Number(node.dataset.count)}));
      const start = performance.now();
      function tick(time) {
        const progress = Math.min(1, Math.max(0, (time - start) / 2000));
        const factor = (1 - Math.cos(Math.PI * progress)) / 2;
        for (const {node, target} of counters) node.textContent = Math.floor(factor * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    observer.observe(section);
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.AOS?.init({duration: 1500, once: true, offset: 100});
    Promise.all(['header', 'footer'].map(loadFragment)).then(() => window.AOS?.refreshHard());
    startCounters();
    const top = document.getElementById('scrollToTop');
    if (top) {
      const update = () => top.classList.toggle('active', scrollY > 300);
      update();
      window.addEventListener('scroll', update, {passive: true});
      top.addEventListener('click', () => window.scrollTo({top: 0, behavior: reduced.matches ? 'instant' : 'smooth'}));
    }
    document.addEventListener('pointermove', event => {
      const button = event.target.closest('.button');
      if (!button) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--x', event.clientX - rect.left + 'px');
      button.style.setProperty('--y', event.clientY - rect.top + 'px');
    }, {passive: true});
    if (window.Swiper && document.querySelector('.testimonial-swiper')) {
      new Swiper('.testimonial-swiper', {
        slidesPerView: 1, spaceBetween: 24, loop: true, speed: 1000,
        autoplay: reduced.matches ? false : {delay: 15000, disableOnInteraction: false},
        pagination: {el: '.swiper-pagination', clickable: true},
        navigation: {nextEl: '.main-slider-button-next', prevEl: '.main-slider-button-prev'}
      });
    }
  });
})();
