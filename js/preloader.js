// Runs immediately after the loader, before the scrollable content is parsed.
(() => {
  const loader = document.currentScript.previousElementSibling;
  if (!loader?.classList.contains('preloader')) return;

  const root = document.documentElement;
  root.classList.add('is-loading');
  let timer;

  function finish() {
    clearTimeout(timer);
    window.removeEventListener('load', fade);
    loader.remove();
    root.classList.remove('is-loading');
  }

  function fade() {
    clearTimeout(timer);
    window.removeEventListener('load', fade);
    loader.addEventListener('transitionend', event => {
      if (event.target === loader && event.propertyName === 'opacity') finish();
    });
    loader.style.opacity = '0';
    // A disabled or cancelled CSS transition may never fire transitionend.
    timer = setTimeout(finish, 550);
  }

  if (loader.classList.contains('archive-loader')) {
    loader.addEventListener('animationend', event => {
      if (event.target === loader) finish();
    });
    timer = setTimeout(finish, 1600);
  } else if (loader.hasAttribute('data-intro')) {
    timer = setTimeout(fade, 1500);
  } else {
    window.addEventListener('load', fade, { once: true });
    timer = setTimeout(fade, 2500);
  }
})();
