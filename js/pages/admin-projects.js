// ===== Вкладка «Проекты»: карточки в разделе "Проекты" на главной =====
    let projects = [];
    let projectsLoaded = false;

    function blankProject() {
        return { url: '', image: '', label: '', title: '', description: '' };
    }

    function loadProjectsData(data) {
        projects = (data && data.projects) || [];
        projectsLoaded = true;
        document.getElementById('overwriteBtnProj').disabled = false;
        document.getElementById('downloadBtnProj').disabled = false;
        document.getElementById('addProjectBtn').style.display = 'block';
        renderProjectsList();
    }

    function collectProjectsData() {
        return { projects: projects };
    }

    function renderProjectsList() {
        const list = document.getElementById('projectsList');
        const empty = document.getElementById('emptyStateProj');
        if (!projectsLoaded) {
            list.innerHTML = '';
            empty.style.display = 'block';
            return;
        }
        empty.style.display = projects.length ? 'none' : 'block';
        list.innerHTML = '';
        projects.forEach(function(p, i) {
            list.appendChild(renderProjectCard(p, i));
        });
    }

    function renderProjectCard(p, idx) {
        const card = document.createElement('div');
        card.className = 'p-card';

        const head = document.createElement('div');
        head.className = 'p-card-head';
        head.addEventListener('click', function() {
            card.classList.toggle('open');
        });

        const title = document.createElement('div');
        title.className = 'p-card-title';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'name-text';
        nameSpan.textContent = p.title || '(без названия)';
        title.appendChild(nameSpan);
        head.appendChild(title);

        const chevron = document.createElement('span');
        chevron.className = 'chevron';
        chevron.textContent = '▾';
        head.appendChild(chevron);

        card.appendChild(head);

        const body = document.createElement('div');
        body.className = 'p-card-body';

        function refreshTitle() {
            nameSpan.textContent = p.title || '(без названия)';
        }

        const row1 = document.createElement('div');
        row1.className = 'field-row';
        row1.appendChild(textField('Категория (метка над заголовком)', p.label, function(v) { p.label = v; }, false, 'PAGESMI'));
        row1.appendChild(textField('Заголовок карточки', p.title, function(v) { p.title = v; refreshTitle(); }, false, 'Конструктор сайтов на React'));
        body.appendChild(row1);

        const row2 = document.createElement('div');
        row2.className = 'field-row';
        row2.appendChild(textField('Ссылка на проект', p.url, function(v) { p.url = v; }, false, 'https://...'));
        row2.appendChild(textField('Путь к картинке', p.image, function(v) { p.image = v; }, false, 'images/project1.jpg'));
        body.appendChild(row2);

        body.appendChild(textField('Описание', p.description, function(v) { p.description = v; }, true));

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const left = document.createElement('div');
        left.className = 'left';

        const dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.textContent = 'Дублировать';
        dupBtn.addEventListener('click', function() {
            const copy = JSON.parse(JSON.stringify(p));
            projects.splice(idx + 1, 0, copy);
            renderProjectsList();
        });
        left.appendChild(dupBtn);
        actions.appendChild(left);

        const delBtn = document.createElement('button');
        delBtn.className = 'danger';
        delBtn.type = 'button';
        delBtn.textContent = 'Удалить проект';
        delBtn.addEventListener('click', function() {
            if (confirm('Удалить проект «' + (p.title || '(без названия)') + '»?')) {
                projects.splice(idx, 1);
                renderProjectsList();
            }
        });
        actions.appendChild(delBtn);

        body.appendChild(actions);
        card.appendChild(body);

        if (idx === 0) card.classList.add('open');

        return card;
    }

    document.getElementById('addProjectBtn').addEventListener('click', function() {
        projects.push(blankProject());
        renderProjectsList();
        const cards = document.querySelectorAll('#projectsList .p-card');
        cards.forEach(function(c) { c.classList.remove('open'); });
        if (cards.length) cards[cards.length - 1].classList.add('open');
    });

    makeFileManager({
        idbKey: 'projectsFileHandle',
        fetchUrl: 'projects/projects.json',
        downloadName: 'projects.json',
        els: {
            openBtn: 'openBtnProj', grantBtn: 'grantBtnProj', fallbackInput: 'fallbackInputProj',
            fallbackLabel: 'fallbackLabelProj', overwriteBtn: 'overwriteBtnProj', downloadBtn: 'downloadBtnProj', status: 'statusProj'
        },
        onData: loadProjectsData,
        collect: collectProjectsData,
        onEmptyState: function() {
            document.getElementById('emptyStateProj').textContent = 'Файл ещё не загружен. Нажми «Открыть projects.json» выше.';
        }
    });
