// ===== Вкладка «Automatics»: лекции =====
    let lectures = [];
    let lecturesLoaded = false;
    // Открытые предметы/лекции храним отдельно, чтобы при добавлении/удалении
    // лекции список не сворачивался целиком — это единственная причина, почему
    // здесь не просто пересобирается DOM с состоянием "всё закрыто".
    const openSubjects = new Set();
    const openLectures = new WeakSet();

    function blankLecture() {
        return { subject: '', title: '', date: '', youtube: '' };
    }

    function pluralizeLectures(n) {
        const mod10 = n % 10;
        const mod100 = n % 100;
        if (mod10 === 1 && mod100 !== 11) return 'лекция';
        if ([2, 3, 4].indexOf(mod10) !== -1 && [12, 13, 14].indexOf(mod100) === -1) return 'лекции';
        return 'лекций';
    }

    function subjectsSorted() {
        return Array.from(new Set(lectures.map(function(l) { return l.subject; }).filter(Boolean)))
            .sort(function(a, b) { return a.localeCompare(b, 'ru'); });
    }

    // Превращает набранные цифры в маску ГГГГ-ММ-ДД по мере ввода — можно
    // печатать просто "20260905", тире расставятся сами.
    function formatDateInput(raw) {
        const digits = (raw || '').replace(/\D/g, '').slice(0, 8);
        let out = digits.slice(0, 4);
        if (digits.length > 4) out += '-' + digits.slice(4, 6);
        if (digits.length > 6) out += '-' + digits.slice(6, 8);
        return out;
    }

    // Из даты ГГГГ-ММ-ДД собирает стандартное название "Лекция от ДД.ММ.ГГГГ".
    function dateToLectureTitle(dateStr) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
        if (!m) return null;
        return 'Лекция от ' + m[3] + '.' + m[2] + '.' + m[1];
    }

    // Проверяет, что дата реально существует в календаре (не 31 апреля, не 30 февраля и т.д.).
    function isValidCalendarDate(dateStr) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
        if (!m) return false;
        const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
        if (month < 1 || month > 12 || day < 1 || day > 31) return false;
        const d = new Date(year, month - 1, day);
        return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
    }

    function loadLecturesData(data) {
        lectures = (data && data.lectures) || [];
        lecturesLoaded = true;
        document.getElementById('updatedFieldLec').value = (data && data.updated) || '';
        document.getElementById('globalSettingsLec').style.display = 'block';
        document.getElementById('overwriteBtnLec').disabled = false;
        document.getElementById('downloadBtnLec').disabled = false;
        document.getElementById('addSubjectBtn').style.display = 'block';
        renderLecturesList();
    }

    function collectLecturesData() {
        return {
            updated: document.getElementById('updatedFieldLec').value.trim(),
            // Подчищаем случайные пробелы по краям — иначе "Предмет" и "Предмет "
            // на сайте превращаются в две разные плитки.
            lectures: lectures.map(function(l) {
                return Object.assign({}, l, {
                    subject: (l.subject || '').trim(),
                    title: (l.title || '').trim()
                });
            })
        };
    }

    function renderLecturesList() {
        const list = document.getElementById('lecturesList');
        const empty = document.getElementById('emptyStateLec');
        if (!lecturesLoaded) {
            list.innerHTML = '';
            empty.style.display = 'block';
            return;
        }
        empty.style.display = lectures.length ? 'none' : 'block';
        list.innerHTML = '';
        subjectsSorted().forEach(function(subject) {
            list.appendChild(renderSubjectGroup(subject));
        });
    }

    function renderSubjectGroup(subject) {
        const items = lectures.filter(function(l) { return l.subject === subject; });

        const group = document.createElement('div');
        group.className = 'subject-group';
        if (openSubjects.has(subject)) group.classList.add('open');

        const head = document.createElement('div');
        head.className = 'subject-group-head';
        head.addEventListener('click', function() {
            group.classList.toggle('open');
            if (group.classList.contains('open')) openSubjects.add(subject);
            else openSubjects.delete(subject);
        });

        const title = document.createElement('div');
        title.className = 'p-card-title';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'name-text';
        nameSpan.textContent = subject;
        const countBadge = document.createElement('span');
        countBadge.className = 'date-badge';
        countBadge.textContent = items.length + ' ' + pluralizeLectures(items.length);
        title.appendChild(nameSpan);
        title.appendChild(countBadge);
        head.appendChild(title);

        const headActions = document.createElement('div');
        headActions.className = 'subject-group-actions';

        const renameBtn = document.createElement('button');
        renameBtn.type = 'button';
        renameBtn.textContent = 'Переименовать';
        renameBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const next = prompt('Новое название предмета', subject);
            if (next === null) return;
            const trimmed = next.trim();
            if (!trimmed || trimmed === subject) return;
            lectures.forEach(function(l) { if (l.subject === subject) l.subject = trimmed; });
            if (openSubjects.has(subject)) { openSubjects.delete(subject); openSubjects.add(trimmed); }
            renderLecturesList();
        });
        headActions.appendChild(renameBtn);

        const delSubjectBtn = document.createElement('button');
        delSubjectBtn.className = 'danger';
        delSubjectBtn.type = 'button';
        delSubjectBtn.textContent = 'Удалить предмет';
        delSubjectBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (confirm('Удалить предмет «' + subject + '» и все его лекции (' + items.length + ')?')) {
                lectures = lectures.filter(function(l) { return l.subject !== subject; });
                openSubjects.delete(subject);
                renderLecturesList();
            }
        });
        headActions.appendChild(delSubjectBtn);

        const chevron = document.createElement('span');
        chevron.className = 'chevron';
        chevron.textContent = '▾';
        headActions.appendChild(chevron);

        head.appendChild(headActions);
        group.appendChild(head);

        const body = document.createElement('div');
        body.className = 'subject-group-body';

        items.forEach(function(l) {
            body.appendChild(renderLectureCard(l));
        });

        const addLectureBtn = document.createElement('button');
        addLectureBtn.className = 'add-item-btn small';
        addLectureBtn.type = 'button';
        addLectureBtn.textContent = '+ Добавить лекцию';
        addLectureBtn.addEventListener('click', function() {
            const blank = blankLecture();
            blank.subject = subject;
            lectures.push(blank);
            openSubjects.add(subject);
            openLectures.add(blank);
            renderLecturesList();
        });
        body.appendChild(addLectureBtn);

        group.appendChild(body);
        return group;
    }

    function renderLectureCard(l) {
        const card = document.createElement('div');
        card.className = 'p-card';
        if (openLectures.has(l)) card.classList.add('open');

        const head = document.createElement('div');
        head.className = 'p-card-head';
        head.addEventListener('click', function() {
            card.classList.toggle('open');
            if (card.classList.contains('open')) openLectures.add(l);
            else openLectures.delete(l);
        });

        const title = document.createElement('div');
        title.className = 'p-card-title';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'name-text';
        nameSpan.textContent = l.title || '(без названия)';
        const dateBadge = document.createElement('span');
        dateBadge.className = 'date-badge';
        dateBadge.textContent = l.date || '—';
        title.appendChild(nameSpan);
        title.appendChild(dateBadge);
        head.appendChild(title);

        const chevron = document.createElement('span');
        chevron.className = 'chevron';
        chevron.textContent = '▾';
        head.appendChild(chevron);

        card.appendChild(head);

        const body = document.createElement('div');
        body.className = 'p-card-body';

        function refreshTitle() {
            nameSpan.textContent = l.title || '(без названия)';
            dateBadge.textContent = l.date || '—';
        }

        // Пока название не тронуто руками, оно держится в синхроне с датой:
        // "Лекция от ДД.ММ.ГГГГ" пересобирается заново при каждом изменении даты.
        let titleAuto = !l.title || l.title === dateToLectureTitle(l.date);

        const dateField = textField('Дата (ГГГГ-ММ-ДД)', l.date, function(v) {
            l.date = formatDateInput(v);
            dateInput.value = l.date;

            const isComplete = l.date.replace(/\D/g, '').length === 8;
            const isValid = !isComplete || isValidCalendarDate(l.date);
            dateInput.classList.toggle('field-invalid', isComplete && !isValid);
            if (isComplete && !isValid) {
                showErrorOverlay('Такой даты не существует: «' + l.date + '». Проверь номер месяца (01–12) и дня.');
            }

            if (titleAuto && isValid) {
                const auto = dateToLectureTitle(l.date);
                if (auto) {
                    l.title = auto;
                    titleInput.value = auto;
                }
            }
            refreshTitle();
        }, false, '2026-09-05');
        const dateInput = dateField.querySelector('input');
        body.appendChild(dateField);

        const titleField = textField('Название лекции', l.title, function(v) {
            titleAuto = false;
            l.title = v;
            refreshTitle();
        }, false, 'Лекция от 05.09.2026');
        const titleInput = titleField.querySelector('input');
        body.appendChild(titleField);

        body.appendChild(textField('Ссылка на YouTube', l.youtube, function(v) { l.youtube = v; }, false, 'https://youtu.be/...'));

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const left = document.createElement('div');
        left.className = 'left';

        const dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.textContent = 'Дублировать';
        dupBtn.addEventListener('click', function() {
            const copy = JSON.parse(JSON.stringify(l));
            lectures.splice(lectures.indexOf(l) + 1, 0, copy);
            openLectures.add(copy);
            renderLecturesList();
        });
        left.appendChild(dupBtn);
        actions.appendChild(left);

        const delBtn = document.createElement('button');
        delBtn.className = 'danger';
        delBtn.type = 'button';
        delBtn.textContent = 'Удалить лекцию';
        delBtn.addEventListener('click', function() {
            if (confirm('Удалить лекцию «' + (l.title || '(без названия)') + '»?')) {
                lectures.splice(lectures.indexOf(l), 1);
                renderLecturesList();
            }
        });
        actions.appendChild(delBtn);

        body.appendChild(actions);
        card.appendChild(body);

        return card;
    }

    document.getElementById('addSubjectBtn').addEventListener('click', function() {
        const name = prompt('Название нового предмета');
        if (name === null) return;
        const trimmed = name.trim();
        if (!trimmed) return;
        const blank = blankLecture();
        blank.subject = trimmed;
        lectures.push(blank);
        openSubjects.add(trimmed);
        openLectures.add(blank);
        renderLecturesList();
    });

    makeFileManager({
        idbKey: 'lecturesFileHandle',
        fetchUrl: 'automatics/lectures.json',
        downloadName: 'lectures.json',
        els: {
            openBtn: 'openBtnLec', grantBtn: 'grantBtnLec', fallbackInput: 'fallbackInputLec',
            fallbackLabel: 'fallbackLabelLec', overwriteBtn: 'overwriteBtnLec', downloadBtn: 'downloadBtnLec', status: 'statusLec'
        },
        onData: loadLecturesData,
        collect: collectLecturesData,
        onEmptyState: function() {
            document.getElementById('emptyStateLec').textContent = 'Файл ещё не загружен. Нажми «Открыть lectures.json» выше.';
        }
    });
