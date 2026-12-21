// ===== Лекции =====
    // Данные лекций живут в automatics/lectures.json — добавляй туда новые записи
    // вида { subject, title, date: "ГГГГ-ММ-ДД", youtube: "ссылка на видео" }.
    // Правку можно делать вручную или через admin.html (локальная админка).
    let LECTURES = [];
    const bySubject = new Map();

    function escapeHtml(value) {
        return String(value).replace(/[&<>"]/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
        })[ch]);
    }

    const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

    function formatLectureDate(iso) {
        const parts = (iso || '').split('-');
        if (parts.length !== 3) return iso || '';
        const [y, m, d] = parts;
        const monthName = MONTHS_RU[Number(m) - 1];
        if (!monthName) return iso;
        return Number(d) + ' ' + monthName + ' ' + y;
    }

    function getYouTubeId(url) {
        const m = (url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
        return m ? m[1] : null;
    }

    function pluralizeLectures(n) {
        const mod10 = n % 10;
        const mod100 = n % 100;
        if (mod10 === 1 && mod100 !== 11) return 'лекция';
        if ([2, 3, 4].indexOf(mod10) !== -1 && [12, 13, 14].indexOf(mod100) === -1) return 'лекции';
        return 'лекций';
    }

    function renderSubjects() {
        const grid = document.getElementById('subjectsGrid');
        if (!grid) return;

        if (!LECTURES.length) {
            grid.innerHTML =
                    '<div class="subjects-empty-state">' +
                        '<div class="subjects-empty-icon">🎬</div>' +
                        '<h5 class="display-6">Упс! На данный момент лекций нет</h5>' +
                        '<p class="text-white-50 mb-0">Как только появится первая лекция — она сразу окажется здесь.</p>' +
                    '</div>';
            return;
        }

        const subjects = Array.from(bySubject.keys()).sort(function(a, b) {
            return a.localeCompare(b, 'ru');
        });

        grid.innerHTML = subjects.map(function(subject) {
            const count = bySubject.get(subject).length;
            return '<div class="subject-card">' +
                        '<h5 class="display-6 subject-name">' + escapeHtml(subject) + '</h5>' +
                        '<span class="subject-count-badge">' + count + ' ' + pluralizeLectures(count) + '</span>' +
                        '<button type="button" class="button kx-btn-ghost w-100 open-subject-btn" data-subject="' + escapeHtml(subject) + '">' +
                            '<span>Смотреть лекции</span>' +
                        '</button>' +
                   '</div>';
        }).join('');

        grid.querySelectorAll('.open-subject-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                openSubjectModal(this.dataset.subject);
            });
        });


    }

    // ===== Оверлей: список дат лекции / просмотр видео =====
    function renderLectureListBody(subject) {
        const items = bySubject.get(subject) || [];

        const body = document.getElementById('lectureModalBody');

        const listHtml = items.map(function(l, idx) {
            const videoId = getYouTubeId(l.youtube);
            const thumb = videoId ? 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg' : '';
            return '<button type="button" class="lecture-list-item" data-idx="' + idx + '">' +
                        '<span class="lecture-list-thumb">' +
                            (thumb ? '<img src="' + thumb + '" alt="" loading="lazy">' : '') +
                            '<svg><use xlink:href="#icon-play"></use></svg>' +
                        '</span>' +
                        '<span class="lecture-list-title"></span>' +
                        '<svg class="lecture-list-arrow" aria-hidden="true"><use xlink:href="#arrow-right"></use></svg>' +
                   '</button>';
        }).join('');

        body.innerHTML =
            '<h5>' + escapeHtml(subject) + '</h5>' +
            '<p class="mb-0">Выбери дату лекции</p>' +
            '<div class="lecture-list">' +
                (items.length ? listHtml : '<div class="subjects-empty">Лекций по этому предмету пока нет — загляни позже.</div>') +
            '</div>';

        body.querySelectorAll('.lecture-list-item').forEach(function(btn) {
            const lecture = items[Number(btn.dataset.idx)];
            const date = formatLectureDate(lecture.date);
            const defaultTitle = 'Лекция от ' + lecture.date.split('-').reverse().join('.');
            const title = lecture.title || defaultTitle;
            btn.querySelector('.lecture-list-title').textContent = title.startsWith(defaultTitle)
                ? date + title.slice(defaultTitle.length)
                : date + ' · ' + title;
            btn.addEventListener('click', function() {
                showLectureVideo(lecture, subject);
            });
        });
    }

    function showLectureVideo(lecture, subject) {
        const videoId = getYouTubeId(lecture.youtube);
        if (!videoId) return;

        const body = document.getElementById('lectureModalBody');
        body.innerHTML =
            '<button type="button" class="modal-back-btn" id="lectureBackBtn">' +
                '<svg style="width:16px;height:16px;"><use xlink:href="#icon-chevron-left"></use></svg>' +
                '<span>Назад к списку лекций</span>' +
            '</button>' +
            '<div class="video-frame-wrap">' +
                '<iframe src="https://www.youtube.com/embed/' + videoId + '?autoplay=1" ' +
                    'title="' + escapeHtml(lecture.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
                    'allowfullscreen></iframe>' +
            '</div>' +
            '<div class="video-info-row">' +
                '<h5 class="video-info-title">' + escapeHtml(lecture.title) + '</h5>' +
                '<a href="https://www.youtube.com/watch?v=' + videoId + '" target="_blank" rel="noopener noreferrer" class="button">' +
                    '<span>Открыть на YouTube</span>' +
                    '<svg><use xlink:href="#arrow-right"></use></svg>' +
                '</a>' +
            '</div>';

        document.getElementById('lectureBackBtn').addEventListener('click', function() {
            renderLectureListBody(subject);
        });


    }

    // ===== Карточка "Последние лекции" =====
    // Свежими считаются все лекции с самой недавней датой в LECTURES — если в
    // один день выгрузили несколько предметов, покажутся они все подряд.
    function renderLatestLectures() {
        const card = document.getElementById('latestLecturesCard');
        if (!card) return;

        if (!LECTURES.length) {
            card.innerHTML = '';
            return;
        }

        const maxDate = LECTURES.reduce(function(max, l) { return l.date > max ? l.date : max; }, LECTURES[0].date);
        const latest = LECTURES
            .filter(function(l) { return l.date === maxDate; })
            .sort(function(a, b) { return a.subject.localeCompare(b.subject, 'ru'); });

        card.innerHTML =
            '<span class="latest-lectures-eyebrow">Последние лекции</span>' +
            '<div class="latest-lectures-list">' +
                latest.map(function(l, idx) {
                    return '<button type="button" class="latest-lecture-item" data-idx="' + idx + '">' +
                                '<span class="latest-lecture-subject">' + escapeHtml(l.subject) + '</span>' +
                                '<span class="latest-lecture-title">' + escapeHtml((l.title || ('Лекция от ' + formatLectureDate(l.date)))) + '</span>' +
                           '</button>';
                }).join('') +
            '</div>';

        card.querySelectorAll('.latest-lecture-item').forEach(function(btn) {
            btn.addEventListener('click', function() {
                const l = latest[Number(this.dataset.idx)];
                document.getElementById('lectureModal').classList.add('active');
                showLectureVideo(l, l.subject);
            });
        });
    }

    function openSubjectModal(subject) {

        renderLectureListBody(subject);
        document.getElementById('lectureModal').classList.add('active');
    }

    function closeLectureModal() {
        document.getElementById('lectureModal').classList.remove('active');
        document.getElementById('lectureModalBody').innerHTML = '';
    }

    document.getElementById('lectureModalClose').addEventListener('click', closeLectureModal);
    document.getElementById('lectureModal').addEventListener('click', function(e) {
        if (e.target === this) closeLectureModal();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeLectureModal();
    });

    fetch('automatics/lectures.json', { cache: 'no-store' })
        .then(response => {
            if (!response.ok) throw new Error(response.statusText);
            return response.json();
        })
        .then(function(data) {
            // Подчищаем случайные пробелы по краям — иначе "Предмет" и "Предмет "
            // из lectures.json превращаются в две разные плитки.
            LECTURES = (data.lectures || []).map(function(l) {
                return Object.assign({}, l, {
                    subject: (l.subject || '').trim(),
                    title: (l.title || '').trim()
                });
            });
            for (const lecture of LECTURES) {
                if (!bySubject.has(lecture.subject)) bySubject.set(lecture.subject, []);
                bySubject.get(lecture.subject).push(lecture);
            }
            for (const items of bySubject.values()) items.sort((a, b) => b.date.localeCompare(a.date));
            renderSubjects();
            renderLatestLectures();
            const updatedBadge = document.getElementById('updatedBadge');
            if (updatedBadge && data.updated) {
                updatedBadge.textContent = 'Обновлено: ' + data.updated;
            }
        })
        .catch(function(err) {
            console.error('Не удалось загрузить automatics/lectures.json', err);
            const grid = document.getElementById('subjectsGrid');
            if (grid) grid.innerHTML = '<div class="subjects-empty">Не удалось загрузить список лекций.</div>';
        });
