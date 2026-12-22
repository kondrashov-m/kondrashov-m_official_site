(() => {
  const clock = document.querySelector('.site-age');
  const epoch = Date.parse(clock.querySelector('time').dateTime);
  const units = [...clock.querySelectorAll('strong')];
  const forms = [['день','дня','дней'],['час','часа','часов'],['минута','минуты','минут'],['секунда','секунды','секунд']];
  const plural = new Intl.PluralRules('ru');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function updateClock() {
    clearTimeout(timer);
    if (document.hidden) return;
    const elapsed = Math.max(0, Date.now() - epoch);
    const seconds = Math.floor(elapsed / 1000);
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    values.forEach((value, i) => {
      const unit = units[i];
      const digits = String(value).padStart(2,'0');
      if (digits === unit.dataset.value) return;
      unit.dataset.value = digits;
      unit.setAttribute('aria-label', String(value));
      const form = plural.select(value);
      unit.nextElementSibling.textContent = forms[i][form === 'one' ? 0 : form === 'few' ? 1 : 2];
      if (unit.children.length !== digits.length) unit.replaceChildren();
      [...digits].forEach((digit, index) => {
        const cell = unit.children[index] || unit.appendChild(document.createElement('span'));
        if (cell.dataset.digit === digit) return;
        const previous = cell.dataset.digit;
        cell.dataset.digit = digit;
        const strip = document.createElement('b');
        strip.textContent = digit;
        cell.replaceChildren(strip);
        if (previous && !still.matches && strip.animate) {
          strip.style.whiteSpace = 'pre';
          strip.textContent = previous + '\n' + digit;
          const roll = strip.animate([{transform:'translateY(0)'},{transform:'translateY(-50%)'}],
            {duration:420,easing:'cubic-bezier(.22,.75,.22,1)',fill:'forwards'});
          roll.onfinish = () => { strip.textContent = digit; roll.cancel(); };
        }
      });
    });
    timer = setTimeout(updateClock, 1000 - elapsed % 1000);
  }
  document.addEventListener('visibilitychange', updateClock);
  updateClock();

  const repo = 'kondrashov-m/kondrashov-m_official_site';
  const dialog = document.querySelector('#history-dialog');
  const confirm = dialog.querySelector('.travel-confirm');
  const screen = dialog.querySelector('.travel-screen');
  const slot = document.querySelector('#travel-frame');
  const rewind = document.querySelector('#travel-rewind');
  const start = document.querySelector('#travel-start');
  const groups = [...document.querySelectorAll('#history-select button')];
  const picker = dialog.querySelector('.travel-options');
  const warning = document.querySelector('#archive-warning');
  let group, choice, animation, timeout;
  function reset() {
    cancelAnimationFrame(animation);
    clearTimeout(timeout);
    warning.close();
    slot.replaceChildren();
    screen.hidden = true;
    confirm.hidden = false;
    dialog.classList.remove('viewing');
    group?.setAttribute('aria-expanded','false');
  }
  const descriptions = {
    "0.1": "Так выглядел мой первый сайт в октябре 2025-го. Вместо портрета на первом экране был медведь с ноутбуком, а самая заметная кнопка вела в «Берлогу». Ниже можно полистать мои первые проекты.",
    "0.2": "Медведь остался на месте, а я занялся мелочами. Поправил картинки в портфолио и подвал. Заодно обновил страницу 404 на случай, если кто-нибудь забредёт не туда.",
    "0.2.1": "В марте я попробовал стиль Liquid Glass. Посмотри на полупрозрачные элементы и кнопку под медведем, а потом сравни их с ноябрьской версией 0.2.",
    "0.3": "В этой версии я обновил информацию о себе и переделал загрузку главной. Тогда у сайта даже было два прелоадера. В апреле я оставил один, а в архиве страница открывается сразу.",
    "0.3.1": "В мае я добавил предупреждение перед входом в «Берлогу». Раньше кнопка под медведем сразу отправляла посетителя дальше. Так на сайте появился отдельный экран перед переходом.",
    "0.3.2": "В августе у «Берлоги» появилась своя страница на сайте. На главной её всё ещё легко узнать по медведю с ноутбуком. До зимнего редизайна оставалось почти четыре месяца.",
    "0.3.3": "Тогда я экспериментировал со звуком. При наведении на карточки контактов раздавался короткий низкий гул, как в «Берлоге». В машине времени этот эксперимент остался только в описании.",
    "0.3.4": "На телефонах меню «Берлоги» пряталось за анимированным фоном. В этом выпуске я поправил порядок слоёв. Главная почти не изменилась, а уже через неделю место медведя занял мой портрет.",
    "0.4": "В сентябре я переделал первый экран. Теперь тебя встречаю я сам, рядом с портретом появились кнопки проектов и «Берлоги», а под ними побежала строка с технологиями.",
    "0.4.1": "Портфолио выросло на две работы. Прокрути до проектов и найди скрипты для Яндекс Заданий и макет в Figma. В первой версии Avrora этих карточек ещё нет.",
    "0.4.2": "Пока главная оставалась прежней, я пополнял архив лекций Automatics и обновлял данные «Берлоги». На этой странице сохранилось сентябрьское портфолио до появления BINDER.",
    "0.5.0": "Я обновил обложки проектов и добавил в панель управления вкладку для смены версии сайта. Теперь номер выпуска можно было менять сразу в нескольких файлах за один раз.",
    "0.5.1": "В портфолио появился BINDER. Я написал его для работы в Service Desk, чтобы следить за временем по заявкам и пользоваться горячими клавишами. Ищи его в разделе проектов.",
    "0.6.0": "На главной впервые пошёл снег, над горами зажглось северное сияние, а я сменил футболку на куртку. Кнопку «Берлоги» рядом с портретом заняло кладбище проектов.",
    "0.6.1": "После зимнего редизайна я сгладил переход к подвалу и поправил окно выбора лекций в Automatics. На главной результат лучше всего видно внизу, где фон постепенно темнеет.",
    "0.6.2": "В этом выпуске я занялся поисковой выдачей. Переписал заголовки и описания шести страниц, добавил разметку Schema.org и обновил карту сайта. Внешне главная почти не изменилась.",
    "0.6.3": "Вернул короткие заголовки вкладок и поправил кавычки в отзывах. На телефонах они наползали на первую строку. Загляни в «Народное мнение» и полистай карточки.",
    "0.6.4": "Впервые собрал «Машину времени». Нашёл в Git 17 версий главной, вплоть до той самой с медведем. А рядом с архивом поставил таймер, который считает, сколько времени прошло с первого коммита.",
    "0.6.5": "Убрал jQuery и лишние плагины, перенёс шрифты на сайт и перевёл 13 изображений в WebP. С этой версии снег отдыхает, пока ты в другой вкладке."
  };
  function choose(button) {
    choice = button;
    for (const item of picker.children) item.setAttribute('aria-pressed', String(item === button));
    const {date, version} = button.dataset;
    const day = new Date(date + 'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
    document.querySelector('#travel-date').textContent = day;
    document.querySelector('#travel-title').textContent = button.dataset.name;
    document.querySelector('#travel-version').textContent = version + ' | ' + button.dataset.name;
    document.querySelector('#travel-intro').textContent = descriptions[version];
  }
  for (const button of groups) {
    button.onclick = () => {
      group = button;
      group.setAttribute('aria-expanded','true');
      picker.replaceChildren();
      for (const [version, [date, name]] of Object.entries(JSON.parse(group.dataset.releases))) {
        const item = document.createElement('button');
        item.type = 'button';
        item.dataset.name = name;
        item.dataset.date = date;
        item.dataset.version = item.textContent = version;
        item.onclick = () => choose(item);
        picker.append(item);
      }
      choose(picker.firstElementChild);
      dialog.showModal();
    };
  }
  dialog.onclose = reset;
  dialog.querySelectorAll('[data-return]').forEach(b => b.onclick = () => dialog.close());
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  warning.querySelector('button').onclick = () => warning.close();
  window.addEventListener('message', event => {
    const frame = slot.querySelector('iframe');
    if (!frame || event.source !== frame.contentWindow || !dialog.open) return;
    if (event.data === 'archive-close') dialog.close();
    if (event.data === 'archive-warning' && !warning.open) warning.showModal();
  });
  start.onclick = () => {
    const {version,date} = choice.dataset;
    confirm.hidden = true;
    screen.hidden = false;
    dialog.classList.add('viewing');
    screen.querySelector('button').focus();
    rewind.hidden = false;
    rewind.classList.remove('ready');
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox','allow-scripts');
    frame.title = 'Главная страница версии ' + version;
    frame.src = 'history/' + version + '.html';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0 : 1500;
    const from = Math.max(Date.now(),Date.parse(date));
    const until = Date.parse(date);
    const stamp = rewind.querySelector('strong');
    const format = new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC'});
    const started = performance.now();
    let loaded = false, heldSince;
    function tick() {
      const elapsed = performance.now() - started;
      const progress = duration ? Math.min(1,elapsed/duration) : 1;
      if (progress < 1) {
        stamp.textContent = format.format(until + (from-until) * (1-progress)**2);
      } else if (heldSince === undefined) {
        stamp.textContent = format.format(until);
        heldSince = performance.now();
      }
      if (heldSince === undefined || performance.now() - heldSince < 2000 || (!loaded && elapsed < 6500)) {
        animation = requestAnimationFrame(tick);
      } else {
        rewind.classList.add('ready');
        timeout = setTimeout(() => rewind.hidden = true, reduced ? 0 : 450);
      }
    }
    frame.onload = () => { loaded = true; };
    slot.replaceChildren(frame);
    tick();
  };


  const list = document.querySelector('#site-commits');
  const stats = document.querySelector('#site-stats');
  const snapshot = {
  "items": [
    [
      "bdaa70239acac576ace67b5f1f337d440b946d74",
      "2026-12-22T02:00:21+03:00",
      "release: 0.6.5 — оптимизация сайта и архив версии 0.6.4"
    ],
    [
      "75a73b4a88827991dd5eecf316169a664f202344",
      "2026-12-19T01:12:30+03:00",
      "release: 0.6.4 — интерактивная история сайта"
    ],
    [
      "fa7f655b1a62b2759b406e7185723d9128ef6426",
      "2026-12-18T12:14:20+03:00",
      "release: 0.6.3 restore short page titles and separate review text from quotes"
    ]
  ],

  "date": "22.12.2026"
};
  snapshot.items.forEach(item => item.push(repo));
  const profile = repo.split('/')[0];
  const day = 86400000;
  const calendar = document.createElement('div');
  calendar.className = 'now-graph';
  document.querySelector('.now-status').append(calendar);
  const profileLink = document.createElement('a');
  profileLink.href = 'https://github.com/' + profile;
  profileLink.textContent = 'Активность на GitHub ↗';
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });

  function chart(data) {
    const start = Date.parse(data.start);
    const end = Date.parse(data.end);
    if (data.profile !== profile || !Array.isArray(data.counts) ||
        !data.counts.every(n => Number.isSafeInteger(n) && n >= 0) ||
        !/^[0-4]{365,371}$/.test(data.levels) ||
        data.counts.length !== data.levels.length ||
        end !== start + (data.counts.length - 1) * day) throw new Error('Invalid calendar');
    if (calendar.dataset.end && calendar.dataset.end > data.end) return;
    const label = document.createElement('small');
    const total = data.counts.reduce((sum, n) => sum + n, 0);
    const summary = 'За год: ' + total + ' · данные на ' + dateFormat.format(end);
    label.textContent = summary;
    const bars = document.createElement('div');
    bars.className = 'now-days';
    const offset = new Date(start).getUTCDay();
    bars.style.setProperty('--weeks', Math.ceil((offset + data.counts.length) / 7));
    data.counts.forEach((count, i) => {
      const cell = document.createElement('span');
      if (!i) cell.style.gridRowStart = offset + 1;
      cell.dataset.level = data.levels[i];
      cell.title = dateFormat.format(start + i * day) + ' · вкладов: ' + count;
      cell.onpointerenter = cell.onclick = () => { label.textContent = cell.title; };
      bars.append(cell);
    });
    bars.onpointerleave = () => { label.textContent = summary; };
    calendar.dataset.end = data.end;
    calendar.replaceChildren(profileLink, label, bars);
  }

  const calendarKey = 'km:activity:v2';
  let lastCalendar = 0;
  let loadingCalendar = false;

  function normalizeCalendar(rows) {
    if (!Array.isArray(rows) || rows.length < 365 || rows.length > 371) throw new Error('Invalid year');
    const days = [...rows].sort((a, b) => a.date.localeCompare(b.date));
    const start = days[0].date;
    const end = days.at(-1).date;
    days.forEach(({date, count, level}, i) => {
      if (date !== new Date(Date.parse(start) + i * day).toISOString().slice(0, 10) ||
          !Number.isSafeInteger(count) || count < 0 ||
          !Number.isInteger(level) || level < 0 || level > 4) throw new Error('Invalid day');
    });
    return {profile, start, end, counts: days.map(d => d.count), levels: days.map(d => d.level).join('')};
  }

  async function loadCalendar() {
    if (loadingCalendar) return;
    loadingCalendar = true;
    try {
      const url = 'https://github-contributions-api.jogruber.de/v4/' + profile + '?y=last';
      const response = await fetch(url, {
        credentials: 'omit', referrerPolicy: 'no-referrer',
        cache: 'no-cache', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return;
      const data = normalizeCalendar((await response.json()).contributions);
      if (calendar.dataset.end && data.end < calendar.dataset.end) return;
      chart(data);
      lastCalendar = Date.now();
      try { localStorage.setItem(calendarKey, JSON.stringify({...data, saved: lastCalendar})); } catch {}
    } catch { /* Keep the cached or bundled calendar and retry on the next tick. */ }
    finally { loadingCalendar = false; }
  }

  calendar.append(profileLink);
  try {
    const saved = JSON.parse(localStorage.getItem(calendarKey));
    if (saved) {
      chart(saved);
      if (Number.isFinite(saved.saved) && saved.saved <= Date.now()) lastCalendar = saved.saved;
    }
  } catch {}
  if (!calendar.dataset.end) {
    fetch('now/activity.json').then(r => r.json()).then(data => {
      if (!calendar.dataset.end) chart(data);
    }).catch(() => {});
  }

  const commitsKey = 'km:author:v1:' + profile;
  const statsKey = 'km:profile:v1:' + profile;
  const profileStats = document.getElementById('profile-stats');
  const interval = 600000;
  const hour = 3600000;
  const active = new Set();

  function readCache(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  function showCommits(data, source) {
    if (!Array.isArray(data.items) || !data.items.length) throw new Error('No commits');
    const links = data.items.slice(0, 3).map(([hash,date,message,repository]) => {
      if (!/^[a-f0-9]{40}$/i.test(hash) || !/^[\w.-]+\/[\w.-]+$/.test(repository) ||
          !Number.isFinite(Date.parse(date))) throw new Error('Invalid commit');
      const li = document.createElement('li');
      const link = document.createElement('a');
      const time = document.createElement('time');
      const name = document.createElement('span');
      const subject = document.createElement('span');
      time.dateTime = date;
      time.textContent = new Date(date).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'});
      time.title = new Date(date).toLocaleString('ru-RU');
      link.href = 'https://github.com/' + repository + '/commit/' + hash;
      name.className = 'commit-repo';
      name.textContent = repository;
      subject.className = 'commit-title';
      subject.textContent = link.title = message;
      link.append(name, subject);
      li.append(time, link);
      return li;
    });
    list.replaceChildren(...links);
    stats.textContent = source + ' · ' + (data.saved
      ? new Date(data.saved).toLocaleString('ru-RU', {dateStyle:'short', timeStyle:'short'})
      : data.date);
  }

  function showProfile(data) {
    if (!Number.isSafeInteger(data.public_repos) || data.public_repos < 0) throw new Error('Invalid profile');
    profileStats.textContent = 'Публичных репозиториев: ' + data.public_repos;
    profileStats.hidden = false;
  }

  async function loadGitHub(key, url, ttl, normalize, show) {
    if (active.has(key)) return;
    const cached = readCache(key);
    if (cached && cached.saved <= Date.now() && Date.now() - cached.saved < ttl) {
      try { show(cached, 'Из кеша'); return; } catch {}
    }
    active.add(key);
    try {
      const response = await fetch('https://api.github.com/' + url, {
        cache:'no-cache', credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(10000)
      });
      if (!response.ok) return;
      const data = {...normalize(await response.json()), saved:Date.now()};
      show(data, 'Обновлено');
      try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
    } catch { /* Keep the most recent successful response. */ }
    finally { active.delete(key); }
  }

  function normalizeCommits(result) {
    const seen = new Set();
    const items = [];
    for (const row of result.items) {
      if (seen.has(row.sha)) continue;
      seen.add(row.sha);
      items.push([row.sha, row.commit.author.date, row.commit.message.split('\n')[0], row.repository.full_name]);
      if (items.length === 3) break;
    }
    return {items};
  }

  showCommits(snapshot, 'Снимок');
  try { showCommits(readCache(commitsKey), 'Из кеша'); } catch {}
  try { showProfile(readCache(statsKey)); } catch {}
  const query = new URLSearchParams({q:'author:' + profile, sort:'author-date', order:'desc', per_page:'10'});

  function refresh() {
    if (document.hidden) return;
    if (Date.now() - lastCalendar >= hour) loadCalendar();
    loadGitHub(commitsKey, 'search/commits?' + query, interval, normalizeCommits, showCommits);
    loadGitHub(statsKey, 'users/' + profile, hour,
      ({public_repos}) => ({public_repos}), showProfile);
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
  setInterval(refresh, interval);
  refresh();
})();
