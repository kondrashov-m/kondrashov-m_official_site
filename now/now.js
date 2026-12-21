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
  const github = 'https://github.com/' + repo;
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
    "0.6.4": "Впервые собрал «Машину времени». Нашёл в Git 17 версий главной, вплоть до той самой с медведем. А рядом с архивом поставил таймер, который считает, сколько времени прошло с первого коммита."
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
      "75a73b4a88827991dd5eecf316169a664f202344",
      "2026-12-19T01:12:30+03:00",
      "release: 0.6.4 — интерактивная история сайта"
    ],
    [
      "fa7f655b1a62b2759b406e7185723d9128ef6426",
      "2026-12-18T12:14:20+03:00",
      "release: 0.6.3 restore short page titles and separate review text from quotes"
    ],
    [
      "630eda6c160b314acb21debd3689717cad1ec948",
      "2026-12-18T03:26:04+03:00",
      "docs: update portfolio README with winter artwork and site screenshots"
    ]
  ],
  "total": 104,
  "date": "19.12.2026",
  "dates": [
    "2026-12-19T01:12:30+03:00",
    "2026-12-18T12:14:20+03:00",
    "2026-12-18T03:26:04+03:00",
    "2026-12-18T03:11:49+03:00",
    "2026-12-18T03:02:53+03:00",
    "2026-12-18T02:35:25+03:00",
    "2026-11-05T19:16:01+03:00",
    "2026-11-05T19:09:21+03:00",
    "2026-10-31T23:54:01+03:00",
    "2026-10-31T00:46:09+03:00",
    "2026-10-30T23:49:56+03:00",
    "2026-10-30T23:49:21+03:00",
    "2026-10-29T22:23:34+03:00",
    "2026-10-26T06:55:33+03:00",
    "2026-10-25T00:35:11+03:00",
    "2026-10-24T15:58:00+03:00",
    "2026-10-21T21:12:55+03:00",
    "2026-10-18T17:29:18+03:00",
    "2026-10-17T16:05:06+03:00",
    "2026-10-17T14:21:37+03:00",
    "2026-10-17T10:35:15+03:00",
    "2026-10-14T21:15:32+03:00",
    "2026-10-13T00:28:32+03:00",
    "2026-10-13T00:09:59+03:00",
    "2026-10-01T23:30:12+03:00",
    "2026-10-01T21:11:03+03:00",
    "2026-09-30T22:13:11+03:00",
    "2026-09-27T07:21:56+03:00",
    "2026-09-23T23:14:01+03:00"
  ]
};
  // Align the 12-week graph to Mondays, using Moscow calendar dates.
  const day = 86400000;
  const dayOf = date => Math.floor((Date.parse(date) + 3 * 3600000) / day);
  function chart(data) {
    const dates = data.dates.map(dayOf);
    const end = Math.max(...dates);
    const start = end - (end + 3) % 7 - 77;
    const counts = new Map();
    for (const date of dates) counts.set(date, (counts.get(date) || 0) + 1);
    const graph = document.createElement('div');
    graph.className = 'now-graph';
    const label = document.createElement('small');
    const format = n => new Date(n * day).toLocaleDateString('ru-RU',{day:'2-digit',month:'short',timeZone:'UTC'});
    const range = format(start) + ' — ' + format(end);
    const limited = dates.length < data.total && Math.min(...dates) >= start;
    const summary = range + (limited ? ' · из последних 100: ' : ' · коммитов: ') + dates.filter(n => n >= start).length;
    label.textContent = summary;
    const bars = document.createElement('div');
    bars.className = 'now-days';
    for (let i = start; i < start + 84; i++) {
      const cell = document.createElement('span');
      const count = counts.get(i) || 0;
      if (i > end) cell.style.visibility = 'hidden';
      else {
        cell.dataset.level = Math.min(count, 4);
        cell.title = format(i) + ' · коммитов: ' + count;
        cell.onpointerenter = () => { label.textContent = cell.title; };
      }
      bars.append(cell);
    }
    bars.onpointerleave = () => { label.textContent = summary; };
    graph.append(label, bars);
    document.querySelector('.now-graph')?.remove();
    document.querySelector('.now-status').append(graph);
  }

  function render(data, label) {
    chart(data);
    const links = data.items.map(([hash,date,message]) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      const time = document.createElement('time');
      time.dateTime = date;
      time.textContent = new Date(date).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'});
      link.href = github + '/commit/' + hash;
      link.textContent = link.title = message;
      li.append(time,link);
      return li;
    });
    list.replaceChildren(...links);
    stats.textContent = 'Коммитов в main: ' + data.total + ' · ' + label;
  }
  const key = 'km:commits:v2';
  let cache;
  try { cache = JSON.parse(localStorage.getItem(key)); } catch {}
  render(snapshot, 'снимок на ' + snapshot.date);
  if (cache?.items?.length && cache.total >= snapshot.total) {
    render(cache, 'из кеша');
    if (Date.now() - cache.saved < 600000) return;
  }
  async function refresh() {
    const response = await fetch('https://api.github.com/repos/' + repo + '/commits?sha=main&per_page=1', {signal:AbortSignal.timeout(8000)});
    if (!response.ok) return;
    const total = Number(response.headers.get('Link')?.match(/[?&]page=(\d+)>; rel="last"/)?.[1]);
    if (!total) return;
    const [latest] = await response.json();
    let {items, dates} = snapshot;
    if (latest.sha !== items[0][0]) {
      const recent = await fetch('https://api.github.com/repos/' + repo + '/commits?sha=' + latest.sha + '&per_page=100', {signal:AbortSignal.timeout(8000)});
      if (!recent.ok) return;
      const commits = await recent.json();
      dates = commits.map(c => c.commit.committer.date);
      items = commits.slice(0,3).map(c => [c.sha,c.commit.committer.date,c.commit.message.split('\n')[0]]);
    }
    const data = {items,total,dates,saved:Date.now()};
    render(data, 'GitHub');
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
  }
  refresh().catch(() => {}); // Keep the dated static snapshot or cached response.
})();
