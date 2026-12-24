[![Михаил Кондрашов — веб-разработка и автоматизация. Открыть kondrashov-m.ru](.github/assets/winter-cover.svg)](https://kondrashov-m.ru/)

<p align="center">
  <a href="https://kondrashov-m.ru/"><b>Открыть сайт ↗</b></a>　·　
  <a href="https://kondrashov-m.ru/#portfolio">Портфолио</a>　·　
  <a href="https://kondrashov-m.ru/resume.html">Резюме</a>　·　
  <a href="https://kondrashov-m.ru/contacts.html">Контакты</a>
</p>

# kondrashov-m.ru

Я Миша Кондрашов. Здесь живёт исходный код моего сайта. Для рабочих смен я написал **BINDER**, чтобы не терять заявки, а для учёбы — **Automatics**, чтобы записывать лекции по расписанию. У закрытых проектов тоже есть своё место. На кладбище можно нажать на надгробие и узнать, чем закончилась каждая история.

**Зимнее обновление · 0.6.6**　 [Что изменилось](#зимнее-обновление) · [Локальный запуск](#локальный-запуск) · [Где что менять](#где-что-менять)

[Галерея](#галерея)　·　[Зимнее обновление](#зимнее-обновление)　·　[Локальный запуск](#локальный-запуск)　·　[Проверки и публикация](#проверки-и-публикация)　·　[Где что менять](#где-что-менять)

## Галерея

| [Главная ↗](https://kondrashov-m.ru/) | [Кладбище проектов ↗](https://kondrashov-m.ru/graveyard.html) |
| :--- | :--- |
| [<img src=".github/assets/home.jpg" width="440" alt="Главная страница с портретом на фоне северного сияния">](https://kondrashov-m.ru/) | [<img src=".github/assets/archive.jpg" width="440" alt="Заснеженные надгробия AutoDrift, «Коннекта» и «Берлоги»">](https://kondrashov-m.ru/graveyard.html) |
| **[BINDER ↗](https://kondrashov-m.ru/binder.html)** | **[Automatics_v18 ↗](https://kondrashov-m.ru/automatics.html)** |
| [<img src=".github/assets/binder.jpg" width="440" alt="Панель BINDER с таймерами заявок и напоминанием о конце смены">](https://kondrashov-m.ru/binder.html) | [<img src=".github/assets/lectures.jpg" width="440" alt="Выбор записи лекции по моделированию систем в Automatics">](https://kondrashov-m.ru/automatics.html) |

<details>
<summary><strong>Кто лежит на кладбище проектов?</strong></summary>

| Годы | Проект | Что осталось |
| --- | --- | --- |
| 2018–2019 | [#AUTODRIFT](https://kondrashov-m.ru/graveyard.html#drift) | Моя первая игра на Unity. На [Game Jolt](https://gamejolt.com/games/AutoDrift/471560) её выложил OKUM. |
| 2020–2022 | [Коннект](https://kondrashov-m.ru/graveyard.html#connect) | Соцсеть с радио, чатами и играми. Сохранилось [сообщество ВКонтакте](https://vk.ru/connect_kondrashov). |
| 2025–2026 | [Берлога](https://kondrashov-m.ru/graveyard.html#berloga) | Бесплатный VPN. [Старая страница](https://kondrashov-m.ru/berloga.html) осталась как капсула времени. |

</details>

## Зимнее обновление

На главной зажглось северное сияние. Снег рисуется на Canvas поверх всей страницы, а в режиме уменьшенного движения снежинки остаются на месте. По кнопке **«Зимнее обновление»** открываются заметки о версии.

В **0.6.6** добавил в машину времени 19-й выпуск — 0.6.5. Перед публикацией GitHub Actions собирает сайт и запускает 16 проверок в Chromium для компьютера и телефона.

В **0.6.5** добавил в машину времени выпуск 0.6.4. Тогда в архиве было 18 версий. Убрал jQuery с основных страниц и вынес стили и скрипты корневых страниц в [css/pages](css/pages/) и [js/pages](js/pages/). Общие файлы используются на нескольких страницах. В четырёх снимках от 0.6.0 до 0.6.3 исправил путь к локальному шрифту.

В **0.6.4** я собрал [машину времени](https://kondrashov-m.ru/#history) из 17 главных страниц от 0.1 до 0.6.3. В архиве можно полистать отзывы и открыть меню. Внешние переходы и скачивания отключены.

В [разделе «Что нового?»](https://kondrashov-m.ru/#now) видны три последних публичных коммита автора по всем репозиториям и годовой календарь профиля GitHub. Браузер проверяет GitHub Search по автору каждые 10 минут. Поиск охватывает основные ветки публичных репозиториев. Число публичных репозиториев обновляется раз в час. Раз в час открытая страница запрашивает годовой календарь через [GitHub Contributions API](https://github-contributions-api.jogruber.de/). Токены и ежедневные коммиты не нужны. Резервный файл `now/activity.json` можно обновить командой `python tools/activity.py`. При сбое остаётся последний корректный снимок. Таймер считает время с первого коммита сайта.

В **0.6.3** я вернул короткие заголовки вкладок и поправил расположение кавычек в отзывах на телефонах.

В [0.6.2](https://github.com/kondrashov-m/kondrashov-m_official_site/commit/14d5f1501d21e7c494d8321afc5fa03471c948c2) я обновил заголовки и описания шести страниц, добавил разметку Schema.org и поправил карту сайта.

## Локальный запуск

Сайт работает на **GitHub Pages**. Для просмотра достаточно Python 3 и статического HTTP-сервера из стандартной библиотеки.

```bash
git clone https://github.com/kondrashov-m/kondrashov-m_official_site.git
cd kondrashov-m_official_site
python -m http.server 8080 --bind 127.0.0.1
```

Откройте [localhost:8080](http://localhost:8080/). В Windows вместо `python` можно использовать `py`, в macOS и Linux — `python3`.

> [!NOTE]
> Запускайте сервер из корня репозитория. При открытии HTML через `file://` браузер может заблокировать загрузку меню, подвала и данных из JSON.

<details>
<summary><strong>Запуск через Node.js и сборка Gulp</strong></summary>

Если удобнее Node.js, из корня проекта запустите альтернативный сервер.

```bash
npm ci
npx http-server . -a 127.0.0.1 -p 8080 -c-1
```

Актуальные страницы лежат в корне. Команда `npm run build` проверяет файлы и собирает локальную копию в `_site/`. Для автоматического обновления запустите `npx gulp watch`. Сборка обновляет файлы поверх предыдущей копии. После удаления страниц начните с пустого каталога `_site/`.

Для сборки использую Node.js 24. Команда `npm test` проверяет HTML, синтаксис JavaScript, данные проектов и лекций, локальные пути, регистр имён и якоря. Внешние сайты при проверке не запрашиваются.

- `npm run assets` создаёт WebP из оригиналов в `images/` и копирует локальные WOFF2 с лицензиями. Список изображений и размеры задаются в `tools/assets.cjs`.
- `npm run build` минифицирует CSS и JS в `_site/` и повторно проверяет ссылки. Файлы `history/` копируются без минификации. GitHub Pages получает проверенную сборку из этой папки.
- `python -m http.server 8066 --bind 127.0.0.1 --directory _site` открывает локальную сборку на отдельном порту.

В `src/`, `docs/` и `dist/` остались только переходы со старых адресов главной, «Берлоги» и кладбища проектов. Исходники старых сборок доступны в истории Git до коммита `9ef3e3e` включительно. Для локального редактора используйте корень репозитория. Архивные конфигурации «Берлоги» исключены из сборки и из Jekyll. Исключения не удаляют данные из Git.

</details>

## Проверки и публикация

После `npm ci` установите браузер и запустите локальную проверку.

```bash
npx playwright install --only-shell chromium
npm run ci
```

Playwright проверяет собранный сайт в Chromium при ширине 375 и 1440 пикселей. Тесты используют локальные копии Bootstrap, AOS и Swiper и воспроизводят ответы GitHub без доступа к личному аккаунту. Для повтора браузерных тестов после сборки есть команда `npm run test:browser`.

В [GitHub Actions](.github/workflows/pages.yml) запросы на слияние в main проходят проверку без публикации. При отправке в main или ручном запуске для main после успешных тестов публикуется содержимое `_site/`. Для перехода на этот способ нужно выбрать **Settings → Pages → Source → GitHub Actions** и сохранить домен `kondrashov-m.ru`. При ошибке тестов снимки и трассировки доступны в артефактах запуска семь дней.

[Правила Linguist](.gitattributes) исключают из статистики снимки прошлых выпусков, сгенерированные данные, переходы и сторонние шрифты. Код управления архивом учитывается.

## Где что менять

| Задача | Файлы |
| --- | --- |
| Обновить главную, отзывы или текст зимнего обновления | [`index.html`](index.html) |
| Изменить навигацию и подвал | [`header.html`](header.html) · [`footer.html`](footer.html) |
| Добавить проект в портфолио | [`projects/projects.json`](projects/projects.json) · [`images/`](images/) |
| Добавить запись лекции | [`automatics/lectures.json`](automatics/lectures.json) · [`automatics.html`](automatics.html) |
| Изменить страницу BINDER | [`binder.html`](binder.html) |
| Дополнить историю закрытого проекта | [`graveyard.html`](graveyard.html) · [`css/graveyard.css`](css/graveyard.css) |
| Настроить снег, оформление и загрузку | [`css/winter.css`](css/winter.css) · [`js/winter.js`](js/winter.js) · [`js/preloader.js`](js/preloader.js) |
| Обновить резюме и способы связи | [`resume.pdf`](resume.pdf) · [`resume.html`](resume.html) · [`contacts.html`](contacts.html) |
| Настроить индексацию | [`robots.txt`](robots.txt) · [`sitemap.xml`](sitemap.xml) · `<head>` каждой страницы |

<details>
<summary><strong>Как добавить лекцию без правки HTML</strong></summary>

В [`automatics/lectures.json`](automatics/lectures.json) добавьте объект в массив `lectures` и обновите поле `updated`. Пример из архива приведён ниже.

```json
{
  "subject": "BackEnd-разработка",
  "title": "Лекция от 05.09.2026",
  "date": "2026-09-05",
  "youtube": "https://youtu.be/kj3OGntE4cY"
}
```

Поле `subject` определяет карточку предмета. Для существующего предмета сохраните его написание. Дату записи указывайте в формате `ГГГГ-ММ-ДД`, а дату обновления архива — `ДД.ММ.ГГГГ`.

</details>

**Стек** · HTML5, CSS, JavaScript, Bootstrap 5, Swiper, AOS, Canvas и SVG. Данные хранятся в JSON.

---

[Telegram](https://t.me/mikondra) · [ВКонтакте](https://vk.com/kondrashov.mikhail) · [GitHub](https://github.com/kondrashov-m) · [Лицензия MIT](https://opensource.org/license/mit/)

<div align="center"><img width="148" height="34" alt="logo" src="https://github.com/user-attachments/assets/1ecfceb6-0999-4955-b38c-b66cd067c2c3" /></div>
