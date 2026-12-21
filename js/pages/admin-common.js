// ===== Общие мелкие помощники (используются обеими вкладками) =====
    function setStatus(elId, text, cls) {
        const el = document.getElementById(elId);
        el.textContent = text;
        el.className = 'status' + (cls ? ' ' + cls : '');
    }

    function showErrorOverlay(message) {
        document.getElementById('errorOverlayMessage').textContent = message;
        document.getElementById('errorOverlay').hidden = false;
    }
    function hideErrorOverlay() {
        document.getElementById('errorOverlay').hidden = true;
    }
    document.getElementById('errorOverlayCloseBtn').addEventListener('click', hideErrorOverlay);
    document.getElementById('errorOverlay').addEventListener('click', function(e) {
        if (e.target === e.currentTarget) hideErrorOverlay();
    });

    function textField(labelText, value, onChange, multiline, placeholder) {
        const wrap = document.createElement('div');
        wrap.className = 'field';
        const lbl = document.createElement('label');
        lbl.textContent = labelText;
        const input = document.createElement(multiline ? 'textarea' : 'input');
        if (!multiline) input.type = 'text';
        if (placeholder) input.placeholder = placeholder;
        input.value = value || '';
        input.addEventListener('input', function() { onChange(input.value); });
        wrap.appendChild(lbl);
        wrap.appendChild(input);
        return wrap;
    }

    function selectField(labelText, value, options, onChange) {
        const wrap = document.createElement('div');
        wrap.className = 'field';
        const lbl = document.createElement('label');
        lbl.textContent = labelText;
        const select = document.createElement('select');
        options.forEach(function(opt) {
            const o = document.createElement('option');
            o.value = opt[0];
            o.textContent = opt[1];
            if (opt[0] === value) o.selected = true;
            select.appendChild(o);
        });
        select.addEventListener('change', function() { onChange(select.value); });
        wrap.appendChild(lbl);
        wrap.appendChild(select);
        return wrap;
    }

    function htmlToPlain(html) {
        if (!html) return '';
        return html
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/p>\s*<p>/gi, '\n\n')
            .replace(/^<p>/i, '')
            .replace(/<\/p>\s*$/i, '')
            .trim();
    }

    function plainToHtml(text) {
        if (!text) return '';
        return text.split(/\n\s*\n/).map(function(para) {
            return '<p>' + para.trim().replace(/\n/g, '<br>') + '</p>';
        }).join('');
    }

    // Эффект волны для кнопок
    function attachButtonRipple() {
        document.querySelectorAll('.button:not([data-ripple-bound])').forEach(btn => {
            btn.dataset.rippleBound = '1';
        });
    }

    // ===== Общий менеджер чтения/записи одного JSON-файла =====
    // Инкапсулирует всю механику File System Access API (открыть/разрешить/перезаписать/
    // скачать/автозагрузить) — обеим вкладкам нужна одна и та же логика, отличаются только
    // id элементов, путь к файлу в репозитории и что делать с загруженными данными.
    const IDB_DB = 'site-admin';
    const IDB_STORE = 'handles';

    function idbOpen() {
        return new Promise(function(resolve, reject) {
            const req = indexedDB.open(IDB_DB, 1);
            req.onupgradeneeded = function() { req.result.createObjectStore(IDB_STORE); };
            req.onsuccess = function() { resolve(req.result); };
            req.onerror = function() { reject(req.error); };
        });
    }
    async function idbSet(key, value) {
        const db = await idbOpen();
        return new Promise(function(resolve, reject) {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(value, key);
            tx.oncomplete = function() { resolve(); };
            tx.onerror = function() { reject(tx.error); };
        });
    }
    async function idbGet(key) {
        const db = await idbOpen();
        return new Promise(function(resolve, reject) {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(key);
            req.onsuccess = function() { resolve(req.result); };
            req.onerror = function() { reject(req.error); };
        });
    }

    function makeFileManager(config) {
        // config: { idbKey, fetchUrl, downloadName, els: {openBtn, grantBtn, fallbackInput, fallbackLabel, overwriteBtn, downloadBtn, status}, onData(data), collect(), onEmptyState() }
        let fileHandle = null;
        let pendingHandle = null;
        const els = config.els;
        const supportsFSA = !!window.showOpenFilePicker;

        if (!supportsFSA) {
            document.getElementById(els.openBtn).style.display = 'none';
            document.getElementById(els.fallbackLabel).style.display = 'inline-block';
            setStatus(els.status, 'Этот браузер не поддерживает прямую запись файлов — используй загрузку/скачивание вручную.', '');
        }

        document.getElementById(els.openBtn).addEventListener('click', async function() {
            try {
                const [handle] = await window.showOpenFilePicker({
                    types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
                });
                fileHandle = handle;
                const file = await handle.getFile();
                config.onData(JSON.parse(await file.text()));
                document.getElementById(els.grantBtn).style.display = 'none';
                try { await idbSet(config.idbKey, handle); } catch (e) { /* IndexedDB недоступен — просто не запомним выбор */ }
                setStatus(els.status, 'Файл открыт. «Перезаписать файл» теперь пишет сразу в него, и браузер запомнит это на будущее.', 'ok');
            } catch (e) {
                if (e.name !== 'AbortError') setStatus(els.status, 'Не удалось открыть файл: ' + e.message, 'err');
            }
        });

        document.getElementById(els.grantBtn).addEventListener('click', async function() {
            if (!pendingHandle) return;
            try {
                const perm = await pendingHandle.requestPermission({ mode: 'readwrite' });
                if (perm === 'granted') {
                    fileHandle = pendingHandle;
                    document.getElementById(els.grantBtn).style.display = 'none';
                    setStatus(els.status, 'Прямая запись разрешена — «Перезаписать файл» теперь пишет сразу на диск.', 'ok');
                } else {
                    setStatus(els.status, 'Разрешение на запись не выдано — используй «Скачать JSON» и замени файл вручную.', 'err');
                }
            } catch (e) {
                setStatus(els.status, 'Не удалось получить разрешение: ' + e.message, 'err');
            }
        });

        document.getElementById(els.fallbackInput).addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function() {
                try {
                    config.onData(JSON.parse(reader.result));
                } catch (err) {
                    setStatus(els.status, 'Файл повреждён или это не JSON: ' + err.message, 'err');
                }
            };
            reader.readAsText(file);
        });

        document.getElementById(els.downloadBtn).addEventListener('click', function() {
            const json = JSON.stringify(config.collect(), null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = config.downloadName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        });

        document.getElementById(els.overwriteBtn).addEventListener('click', async function() {
            const json = JSON.stringify(config.collect(), null, 2);

            if (!supportsFSA) {
                setStatus(els.status, 'Этот браузер не поддерживает прямую запись файлов — используй «Скачать JSON» и замени файл вручную.', 'err');
                return;
            }

            if (!fileHandle) {
                try {
                    const [handle] = await window.showOpenFilePicker({
                        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
                    });
                    fileHandle = handle;
                    document.getElementById(els.grantBtn).style.display = 'none';
                } catch (e) {
                    if (e.name === 'AbortError') { setStatus(els.status, 'Перезапись отменена.', ''); return; }
                    setStatus(els.status, 'Не удалось открыть диалог выбора файла (' + e.name + ': ' + e.message + ').', 'err');
                    return;
                }
            }

            try {
                const perm = await fileHandle.requestPermission({ mode: 'readwrite' });
                if (perm !== 'granted') throw new Error('нет разрешения на запись (' + perm + ')');
                const writable = await fileHandle.createWritable();
                await writable.write(json);
                await writable.close();
                try { await idbSet(config.idbKey, fileHandle); } catch (e) { /* IndexedDB недоступен — не критично */ }
                setStatus(els.status, 'Файл перезаписан — не забудь закоммитить и запушить.', 'ok');
            } catch (e) {
                setStatus(els.status, 'Не удалось перезаписать файл напрямую (' + e.name + ': ' + e.message + ').', 'err');
            }
        });

        (async function init() {
            if (supportsFSA) {
                try {
                    const handle = await idbGet(config.idbKey);
                    if (handle) {
                        const perm = await handle.queryPermission({ mode: 'readwrite' });
                        if (perm === 'granted') {
                            fileHandle = handle;
                            const file = await handle.getFile();
                            config.onData(JSON.parse(await file.text()));
                            setStatus(els.status, 'Загружено напрямую из ранее открытого файла — «Перезаписать файл» пишет сразу на диск.', 'ok');
                            return;
                        }
                        if (perm === 'prompt') {
                            pendingHandle = handle;
                            document.getElementById(els.grantBtn).style.display = 'inline-flex';
                        }
                    }
                } catch (e) { /* handle мог устареть (файл перемещён/удалён) — просто игнорируем */ }
            }
            try {
                const res = await fetch(config.fetchUrl, { cache: 'no-store' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                config.onData(data);
                setStatus(els.status, 'Автозагрузка: ' + config.fetchUrl + '. При первом нажатии «Перезаписать файл» браузер один раз попросит указать этот файл, дальше будет сохранять само.', 'ok');
            } catch (e) {
                if (config.onEmptyState) config.onEmptyState();
            }
        })();
    }

    // ===== Переключение вкладок =====
    window.activateTab = activateTab;
    function activateTab(name) {
        document.getElementById('paneBerloga').hidden = name !== 'berloga';
        document.getElementById('paneAutomatics').hidden = name !== 'automatics';
        document.getElementById('paneProjects').hidden = name !== 'projects';
        document.getElementById('paneVersion').hidden = name !== 'version';
        document.getElementById('tabBtnBerloga').classList.toggle('active', name === 'berloga');
        document.getElementById('tabBtnAutomatics').classList.toggle('active', name === 'automatics');
        document.getElementById('tabBtnProjects').classList.toggle('active', name === 'projects');
        document.getElementById('tabBtnVersion').classList.toggle('active', name === 'version');
    }
    document.getElementById('tabBtnBerloga').addEventListener('click', function() { activateTab('berloga'); });
    document.getElementById('tabBtnAutomatics').addEventListener('click', function() { activateTab('automatics'); });
    document.getElementById('tabBtnProjects').addEventListener('click', function() { activateTab('projects'); });
    document.getElementById('tabBtnVersion').addEventListener('click', function() { activateTab('version'); });
