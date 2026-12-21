(async () => {
  const grid = document.getElementById('portfolio-grid');
  const template = document.getElementById('project-card');

  function webUrl(path) {
    if (!path) return null;
    try {
      const url = new URL(path, document.baseURI);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }

  try {
    const response = await fetch('projects/projects.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error(response.statusText);
    const {projects} = await response.json();
    const cards = document.createDocumentFragment();
    for (const project of projects) {
      const href = webUrl(project.url);
      const src = webUrl(project.image);
      if (!href || !src) continue;
      const card = template.content.cloneNode(true);
      card.querySelector('a').href = href;
      const image = card.querySelector('img');
      image.src = src;
      image.alt = project.title;
      card.querySelector('.project-label').textContent = project.label;
      card.querySelector('h5').textContent = project.title;
      card.querySelector('.project-description').textContent = project.description;
      cards.append(card);
    }
    grid.replaceChildren(cards);
    window.AOS?.refresh();
  } catch (error) {
    grid.textContent = 'Не удалось загрузить проекты. Попробуй обновить страницу.';
    console.error(error);
  }
})();
