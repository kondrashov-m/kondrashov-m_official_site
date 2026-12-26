const {test: base, expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const vendor = new Map([
  ['/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css', 'bootstrap/dist/css/bootstrap.min.css'],
  ['/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js', 'bootstrap/dist/js/bootstrap.bundle.min.js'],
  ['/npm/swiper@9/swiper-bundle.min.js', 'swiper/swiper-bundle.min.js'],
  ['/npm/swiper@9/swiper-bundle.min.css', 'swiper/swiper-bundle.min.css'],
  ['/aos@2.3.1/dist/aos.css', 'aos/dist/aos.css'],
  ['/aos@2.3.1/dist/aos.js', 'aos/dist/aos.js']
]);

const test = base.extend({
  page: async ({page, baseURL}, use) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith(baseURL) && response.status() >= 400)
        errors.push(response.status() + ' ' + response.url());
    });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      const file = vendor.get(url.pathname);
      if (file) return route.fulfill({path: path.resolve('node_modules', file),
        headers: {'access-control-allow-origin': '*'}});
      return route.abort();
    });
    await use(page);
    expect(errors).toEqual([]);
  }
});

test('главная, карточки, SEO и окно обновления', async ({page}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('kondrashov-m | Официальный сайт');
  await expect(page.locator('.kx-hero-lead')).toHaveText(/^Делаю сайты/);
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(data['@graph'].find(x => x['@type'] === 'Person').name).toBe('Кондрашов Михаил Иванович');
  const cards = page.locator('.kx-project-card');
  await expect(cards).toHaveCount(require('../_site/projects/projects.json').projects.length);
  await expect(page.locator('#header-nav')).toHaveCount(1);
  await expect(page.locator('#footer-placeholder .version-info')).toBeVisible();
  await page.locator('[data-winter-notes]').click();
  await expect(page.locator('#winter-notes')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#winter-notes')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('навигация и исходные тексты', async ({page, isMobile}) => {
  await page.goto('/');
  await expect(page.locator('.preloader')).toHaveCount(0);
  if (isMobile) {
    await page.locator('#header-nav .navbar-toggler').click();
    await expect(page.locator('#offcanvasNavbar')).toBeVisible();
  }
  await page.locator('#header-nav').getByRole('link', {name: 'Контакты'}).click();
  await expect(page).toHaveTitle('kondrashov-m | Контакты');
  await expect(page.locator('p.lead').first()).toContainText('Я Михаил Кондрашов.');
  await page.goto('/resume.html');
  await expect(page).toHaveTitle('kondrashov-m | Резюме');
  await expect(page.locator('p.lead').first()).toContainText('Михаил Кондрашов —');
});

test('дедупликация, кеш и обновление коммитов', async ({page}) => {
  let requests = 0;
  await page.clock.install();
  await page.route('https://api.github.com/search/commits*', route => {
    expect(new URL(route.request().url()).searchParams.get('q')).toBe('author:kondrashov-m');
    requests++;
    return route.fulfill({json: {items: [1,1,2,3].map(n => ({
      sha:String(n).repeat(40), repository:{full_name:'demo/project-' + n},
      commit:{author:{date:'2026-12-22T00:00:00Z'}, message:'Update ' + requests}
    }))}});
  });
  const profileRequests = [];
  page.on('request', r => { if (r.url().startsWith('https://api.github.com/users/')) profileRequests.push(r.url()); });
  await page.route('https://github-contributions-api.jogruber.de/**', r => r.fulfill({
    json: {contributions:Array.from({length:365}, (_,i) => ({
      date:new Date(Date.UTC(2030,0,i+1)).toISOString().slice(0,10), count:1, level:1
    }))}
  }));
  await page.goto('/');
  await expect(page.locator('.now-days span')).toHaveCount(365);
  await expect(page.locator('.commit-repo')).toHaveText(['demo/project-1','demo/project-2','demo/project-3']);
  await page.reload();
  await expect(page.locator('#site-stats')).toContainText('Из кеша');
  expect(requests).toBe(1);
  await page.clock.fastForward(601000);
  await expect(page.locator('.commit-title').first()).toHaveText('Update 2');
  expect(profileRequests).toEqual([]);
});

test('без GitHub доступны резервный календарь и архив', async ({page}) => {
  await page.goto('/#now');
  await expect(page.locator('#site-stats')).toContainText('Снимок');
  await expect(page.locator('.now-days span')).toHaveCount(require('../_site/now/activity.json').counts.length);
  await page.locator('#history-select button').last().click();
  await page.locator('[data-version="0.6.6"]').click();
  await page.locator('#travel-start').click();
  await expect(page.locator('#travel-frame iframe')).toHaveAttribute('sandbox','allow-scripts');
  await expect(page.frameLocator('#travel-frame iframe').locator('.now-status h3')).toHaveText('Проверяю сайт · 0.6.6');
  await page.locator('.travel-screen [data-return]').click();
  await expect(page.locator('#history-dialog')).toBeHidden();
});

test('все архивные выпуски открываются', async ({page}) => {
  const files = fs.readdirSync('_site/history').filter(f => f.endsWith('.html'));
  expect(files.length).toBeGreaterThanOrEqual(20);
  for (const file of files) {
    expect((await page.goto('/history/' + file)).ok()).toBe(true);
    await expect(page.locator('body')).not.toBeEmpty();
  }
});

test('истории закрытых проектов', async ({page}) => {
  await page.goto('/graveyard.html');
  for (const id of ['drift','connect','berloga']) {
    await page.locator('.stone[aria-controls="' + id + '"]').click();
    await expect(page.locator('#' + id)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#' + id)).toBeHidden();
  }
});

test('выбор лекции и возврат к списку', async ({page}) => {
  await page.goto('/automatics.html');
  await page.locator('.open-subject-btn').first().click();
  await page.locator('.lecture-list-item').first().click();
  await expect(page.locator('#lectureModalBody iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube\.com\/embed\//);
  await page.locator('#lectureBackBtn').click();
  await expect(page.locator('.lecture-list-item').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lectureModalBody iframe')).toHaveCount(0);
});

test('таймер BINDER', async ({page}) => {
  await page.goto('/binder.html');
  const timer = page.locator('.bx-timer-run b').first();
  await expect(timer).toHaveText(/^\d+:\d+/);
  await expect(timer).not.toHaveText(await timer.innerText());
});
