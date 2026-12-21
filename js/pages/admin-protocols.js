// ===== Вкладка «Берлога»: протоколы =====
    let protocols = [];
    let protocolsLoaded = false;

    const ICONS = [
        ['download', 'Скачивание (стрелка вниз)'],
        ['import', 'Импорт / подключение'],
        ['shield', 'Щит с галочкой'],
        ['link', 'Ссылка (цепь)'],
        ['help', 'Внешняя ссылка'],
        ['info', 'Информация']
    ];
    const ACTIONS = [
        ['download', 'Скачать файл'],
        ['copy', 'Скопировать ссылку'],
        ['details', 'Показать подробную инструкцию'],
        ['link', 'Открыть ссылку / страницу']
    ];

    function blankStep() {
        return { icon: 'download', title: '', text: '', buttonLabel: '', action: 'download', url: '' };
    }

    function blankProtocol() {
        return {
            name: 'Новый протокол',
            app: '',
            platform: '',
            type: 'file',
            file: '',
            link: '',
            desc: '',
            status: 'ok',
            steps: [blankStep(), blankStep(), blankStep()],
            details: '',
            note: ''
        };
    }

    function loadProtocolsData(data) {
        protocols = (data && data.protocols) || [];
        protocolsLoaded = true;
        document.getElementById('updatedField').value = (data && data.updated) || '';
        document.getElementById('globalSettings').style.display = 'block';
        document.getElementById('overwriteBtn').disabled = false;
        document.getElementById('downloadBtn').disabled = false;
        document.getElementById('addProtocolBtn').style.display = 'block';
        renderProtocolsList();
    }

    function collectProtocolsData() {
        return {
            updated: document.getElementById('updatedField').value.trim(),
            protocols: protocols
        };
    }

    function renderProtocolsList() {
        const list = document.getElementById('protocolsList');
        const empty = document.getElementById('emptyState');
        if (!protocolsLoaded) {
            list.innerHTML = '';
            empty.style.display = 'block';
            return;
        }
        empty.style.display = protocols.length ? 'none' : 'block';
        list.innerHTML = '';
        protocols.forEach(function(p, i) {
            list.appendChild(renderProtocolCard(p, i));
        });
    }

    function renderStepBlock(p, step, idx) {
        const block = document.createElement('div');
        block.className = 'step-block';

        const head = document.createElement('div');
        head.className = 'step-block-head';
        head.appendChild(document.createTextNode('Шаг ' + (idx + 1)));
        const removeBtn = document.createElement('button');
        removeBtn.className = 'danger';
        removeBtn.type = 'button';
        removeBtn.textContent = 'Удалить шаг';
        removeBtn.addEventListener('click', function() {
            p.steps.splice(idx, 1);
            renderProtocolsList();
        });
        head.appendChild(removeBtn);
        block.appendChild(head);

        const row1 = document.createElement('div');
        row1.className = 'field-row';
        row1.appendChild(selectField('Иконка', step.icon, ICONS, function(v) { step.icon = v; }));
        row1.appendChild(textField('Заголовок', step.title, function(v) { step.title = v; }));
        block.appendChild(row1);

        block.appendChild(textField('Описание шага', step.text, function(v) { step.text = v; }, true));

        const row2 = document.createElement('div');
        row2.className = 'field-row';
        row2.appendChild(textField('Текст на кнопке', step.buttonLabel, function(v) { step.buttonLabel = v; }));
        row2.appendChild(selectField('Действие кнопки', step.action, ACTIONS, function(v) {
            step.action = v;
            renderProtocolsList();
        }));
        block.appendChild(row2);

        if (step.action === 'link') {
            block.appendChild(textField('Ссылка / страница (напр. contacts.html или https://...)', step.url, function(v) { step.url = v; }));
        }

        return block;
    }

    function renderProtocolCard(p, idx) {
        const card = document.createElement('div');
        card.className = 'p-card';

        const head = document.createElement('div');
        head.className = 'p-card-head';
        head.addEventListener('click', function() {
            card.classList.toggle('open');
        });

        const title = document.createElement('div');
        title.className = 'p-card-title';
        const dot = document.createElement('span');
        dot.className = 'status-dot ' + (p.status === 'maintenance' ? 'maintenance' : 'ok');
        title.appendChild(dot);
        const nameSpan = document.createElement('span');
        nameSpan.className = 'name-text';
        nameSpan.textContent = p.name || '(без названия)';
        title.appendChild(nameSpan);
        head.appendChild(title);

        const chevron = document.createElement('span');
        chevron.className = 'chevron';
        chevron.textContent = '▾';
        head.appendChild(chevron);

        card.appendChild(head);

        const body = document.createElement('div');
        body.className = 'p-card-body';

        const row1 = document.createElement('div');
        row1.className = 'field-row';
        row1.appendChild(textField('Название', p.name, function(v) { p.name = v; nameSpan.textContent = v || '(без названия)'; }));
        row1.appendChild(textField('Приложение', p.app, function(v) { p.app = v; }));
        row1.appendChild(textField('Платформа', p.platform, function(v) { p.platform = v; }));
        body.appendChild(row1);

        const row2 = document.createElement('div');
        row2.className = 'field-row';
        row2.appendChild(selectField('Тип', p.type, [['file', 'Файл (скачивание)'], ['link', 'Ссылка (копирование + QR)']], function(v) {
            p.type = v;
            renderProtocolsList();
        }));
        row2.appendChild(selectField('Статус', p.status, [['ok', 'Работает'], ['maintenance', 'Тех. работы']], function(v) {
            p.status = v;
            dot.className = 'status-dot ' + (v === 'maintenance' ? 'maintenance' : 'ok');
        }));
        if (p.type === 'file') {
            row2.appendChild(textField('Путь к файлу (напр. SEKRET/config.ehi)', p.file, function(v) { p.file = v; }));
        } else {
            row2.appendChild(textField('Ссылка (vless://...)', p.link, function(v) { p.link = v; }));
        }
        body.appendChild(row2);

        body.appendChild(textField('Короткое описание (в карточке и в шапке оверлея)', p.desc, function(v) { p.desc = v; }, true));

        const stepsLabel = document.createElement('div');
        stepsLabel.className = 'section-label';
        stepsLabel.textContent = 'Шаги (карточки 1-2-3 в оверлее)';
        body.appendChild(stepsLabel);

        const stepsWrap = document.createElement('div');
        if (!p.steps) p.steps = [];
        p.steps.forEach(function(step, si) {
            stepsWrap.appendChild(renderStepBlock(p, step, si));
        });
        body.appendChild(stepsWrap);

        const addStepBtn = document.createElement('button');
        addStepBtn.type = 'button';
        addStepBtn.textContent = '+ Добавить шаг';
        addStepBtn.addEventListener('click', function() {
            p.steps.push(blankStep());
            renderProtocolsList();
        });
        body.appendChild(addStepBtn);

        const detailsLabel = document.createElement('div');
        detailsLabel.className = 'section-label';
        detailsLabel.textContent = 'Подробная инструкция (аккордеон)';
        body.appendChild(detailsLabel);

        const detailsField = textField('Каждый абзац — с новой пустой строки', htmlToPlain(p.details), function(v) {
            p.details = plainToHtml(v);
        }, true);
        detailsField.querySelector('textarea').style.minHeight = '8em';
        body.appendChild(detailsField);

        const noteLabel = document.createElement('div');
        noteLabel.className = 'section-label';
        noteLabel.textContent = 'Инфо-плашка внизу оверлея';
        body.appendChild(noteLabel);
        body.appendChild(textField('Текст плашки (необязательно)', p.note, function(v) { p.note = v; }, true));

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const left = document.createElement('div');
        left.className = 'left';

        const dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.textContent = 'Дублировать';
        dupBtn.addEventListener('click', function() {
            const copy = JSON.parse(JSON.stringify(p));
            copy.name = copy.name + ' (копия)';
            protocols.splice(idx + 1, 0, copy);
            renderProtocolsList();
        });
        left.appendChild(dupBtn);
        actions.appendChild(left);

        const delBtn = document.createElement('button');
        delBtn.className = 'danger';
        delBtn.type = 'button';
        delBtn.textContent = 'Удалить протокол';
        delBtn.addEventListener('click', function() {
            if (confirm('Удалить протокол «' + p.name + '»?')) {
                protocols.splice(idx, 1);
                renderProtocolsList();
            }
        });
        actions.appendChild(delBtn);

        body.appendChild(actions);
        card.appendChild(body);

        if (idx === 0) card.classList.add('open');

        return card;
    }

    document.getElementById('addProtocolBtn').addEventListener('click', function() {
        protocols.push(blankProtocol());
        renderProtocolsList();
        const cards = document.querySelectorAll('#protocolsList .p-card');
        cards.forEach(function(c) { c.classList.remove('open'); });
        if (cards.length) cards[cards.length - 1].classList.add('open');
    });

    makeFileManager({
        idbKey: 'protocolsFileHandle',
        fetchUrl: 'berloga/protocols.json',
        downloadName: 'protocols.json',
        els: {
            openBtn: 'openBtn', grantBtn: 'grantBtn', fallbackInput: 'fallbackInput',
            fallbackLabel: 'fallbackLabel', overwriteBtn: 'overwriteBtn', downloadBtn: 'downloadBtn', status: 'status'
        },
        onData: loadProtocolsData,
        collect: collectProtocolsData,
        onEmptyState: function() {
            document.getElementById('emptyState').textContent = 'Файл ещё не загружен. Нажми «Открыть protocols.json» выше.';
        }
    });
