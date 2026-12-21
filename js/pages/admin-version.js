// ===== Вкладка «Версия»: номер версии и коднейм сайта =====
    // Версия хранится в нескольких местах — все правятся разом:
    //   footer.html  — главный источник (подгружается на все страницы, оттуда же её берёт берлога);
    //   index.html   — запасной футер внутри #footer-placeholder (виден, пока footer.html не загрузился);
    //   berloga.html — запасная строка загрузчика «berloga X.Y» на случай, если footer.html не загрузится.
    (function() {
        const SPAN_RE = /(<span class="version-info" title="codename: )([^"]*)(">Версия )([^<]*)(<\/span>)/g;
        const BERLOGA_RE = /('> kondrashov-m \| berloga )([^']*)(',)/;
        const TARGETS = [
            { name: 'footer.html',  what: 'футер всех страниц — версия и коднейм', kind: 'span', required: true },
            { name: 'index.html',   what: 'запасной футер на главной',            kind: 'span' },
            { name: 'graveyard.html', what: 'футер кладбища проектов', kind: 'span' },
            { name: 'berloga.html', what: 'строка загрузчика берлоги',            kind: 'berloga' }
        ];
        const VERSION_OK = /^\d+(\.\d+){1,2}$/;
        const supportsDir = !!window.showDirectoryPicker;

        let dirHandle = null, pendingDir = null;
        let texts = {};          // имя файла -> текущий текст
        let current = null;      // { version, codename }

        const $ = function(id) { return document.getElementById(id); };
        const st = function(t, c) { setStatus('statusVer', t, c); };

        function readCurrent(text, kind) {
            if (kind === 'berloga') {
                const m = text.match(BERLOGA_RE);
                return m ? { version: m[2] } : null;
            }
            SPAN_RE.lastIndex = 0;
            const m = SPAN_RE.exec(text);
            return m ? { version: m[4].trim(), codename: m[2] } : null;
        }

        function applyTo(text, kind, version, codename) {
            if (kind === 'berloga') {
                return text.replace(BERLOGA_RE, function(_, a, _v, c) { return a + version + c; });
            }
            return text.replace(/(ВЕРСИЯ |Зимнее обновление · )\d+\.\d+\.\d+/g, (_, prefix) => prefix + version)
                       .replace(SPAN_RE, function(_, a, _c, b, _v, e) { return a + codename + b + version + e; });
        }

        function bump(v, part) {
            const n = (v || '0.0.0').split('.').map(function(x) { return parseInt(x, 10) || 0; });
            while (n.length < 3) n.push(0);
            if (part === 'major') return (n[0] + 1) + '.0.0';
            if (part === 'minor') return n[0] + '.' + (n[1] + 1) + '.0';
            return n[0] + '.' + n[1] + '.' + (n[2] + 1);
        }

        function escapeHtml(s) {
            return String(s).replace(/[&<>"]/g, function(ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; });
        }

        function newValues() {
            return { version: $('verNewNum').value.trim(), codename: $('verNewCode').value.trim() };
        }

        function validate(v) {
            if (!v.version) return 'Укажи номер версии.';
            if (!VERSION_OK.test(v.version)) return 'Номер версии — только цифры через точку, например 0.4.3.';
            if (!v.codename) return 'Укажи коднейм.';
            if (/["<>']/.test(v.codename)) return 'В коднейме нельзя использовать кавычки и угловые скобки.';
            return null;
        }

        function render() {
            if (current) {
                $('verNowNum').textContent = current.version;
                $('verNowCode').textContent = current.codename || '—';
                $('bumpPatchVal').textContent = bump(current.version, 'patch');
                $('bumpMinorVal').textContent = bump(current.version, 'minor');
                $('bumpMajorVal').textContent = bump(current.version, 'major');
            }
            const v = newValues();
            const err = validate(v);
            ['Patch', 'Minor', 'Major'].forEach(function(p) {
                $('bump' + p).classList.toggle('picked', !!current && v.version === bump(current.version, p.toLowerCase()));
            });

            const changed = current && (v.version !== current.version || v.codename !== current.codename);
            if (!current) {
                $('verPreview').textContent = 'Не удалось прочитать footer.html — выбери папку сайта кнопкой выше.';
            } else if (err) {
                $('verPreview').innerHTML = '<span style="color:#ff5252">' + escapeHtml(err) + '</span>';
            } else if (!changed) {
                $('verPreview').textContent = 'Выбери новую версию кнопками выше или впиши вручную.';
            } else {
                $('verPreview').innerHTML = 'Версия ' + escapeHtml(current.version) + ' «' + escapeHtml(current.codename) + '»' +
                    '<span class="arrow">→</span><span class="new">Версия ' + escapeHtml(v.version) + ' «' + escapeHtml(v.codename) + '»</span>';
            }

            $('verFiles').innerHTML = TARGETS.map(function(t) {
                const text = texts[t.name];
                let state, cls;
                if (text == null) { state = 'не прочитан'; cls = 'warn'; }
                else {
                    const cur = readCurrent(text, t.kind);
                    if (!cur) { state = t.required ? 'метка версии не найдена' : 'нечего менять'; cls = t.required ? 'err' : ''; }
                    else if (!changed || err) { state = 'сейчас ' + cur.version; cls = ''; }
                    else { state = cur.version + ' → ' + v.version; cls = 'ok'; }
                }
                return '<div class="ver-file"><div><code>' + t.name + '</code><div class="what">' + t.what + '</div></div>' +
                    '<span class="state ' + cls + '">' + escapeHtml(state) + '</span></div>';
            }).join('');

            const ready = !!current && !err && changed;
            $('applyBtnVer').disabled = !ready;
            $('downloadBtnVer').disabled = !ready;
        }

        function loadTexts(map) {
            texts = map;
            current = texts['footer.html'] != null ? readCurrent(texts['footer.html'], 'span') : null;
            if (current) {
                if (!$('verNewNum').value) $('verNewNum').value = current.version;
                if (!$('verNewCode').value) $('verNewCode').value = current.codename;
            }
            render();
        }

        async function readFromDir(dir) {
            const map = {};
            for (const t of TARGETS) {
                try {
                    const fh = await dir.getFileHandle(t.name);
                    map[t.name] = await (await fh.getFile()).text();
                } catch (e) { /* файла нет в этой папке */ }
            }
            if (map['footer.html'] == null) throw new Error('в выбранной папке нет footer.html — нужна корневая папка сайта');
            return map;
        }

        async function readFromServer() {
            const map = {};
            await Promise.all(TARGETS.map(async function(t) {
                try {
                    const r = await fetch(t.name, { cache: 'no-store' });
                    if (r.ok) map[t.name] = await r.text();
                } catch (e) { /* открыто как file:// или файла нет */ }
            }));
            return map;
        }

        async function useDir(dir) {
            loadTexts(await readFromDir(dir));
            dirHandle = dir;
            $('grantBtnVer').style.display = 'none';
            if (window.refreshGhList) window.refreshGhList();
            try { await idbSet('siteDirHandle', dir); } catch (e) { /* не запомним — не страшно */ }
        }

        $('pickDirBtnVer').addEventListener('click', async function() {
            if (!supportsDir) {
                st('Этот браузер не умеет работать с папками — открой админку в Chrome или Edge, либо используй «Скачать изменённые файлы».', 'err');
                return;
            }
            try {
                const dir = await window.showDirectoryPicker({ id: 'site-root', mode: 'readwrite' });
                await useDir(dir);
                st('Папка «' + dir.name + '» подключена — сохранение пишет прямо в файлы.', 'ok');
            } catch (e) {
                if (e.name !== 'AbortError') st('Не получилось открыть папку: ' + e.message, 'err');
            }
        });

        $('grantBtnVer').addEventListener('click', async function() {
            if (!pendingDir) return;
            try {
                if (await pendingDir.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new Error('доступ не выдан');
                await useDir(pendingDir);
                st('Доступ к папке «' + pendingDir.name + '» получен.', 'ok');
            } catch (e) {
                st('Не получилось: ' + e.message, 'err');
            }
        });

        window.siteVersionInfo = function() { return newValues(); };
        window.getSiteDir = function() { return dirHandle; };
        // После отправки на GitHub без папки: считаем отправленные тексты текущими
        window.applyPublishedTexts = function(map) {
            loadTexts(Object.assign({}, texts, map));
        };
        // Готовые тексты файлов с новой версией — для отправки на GitHub без выбранной папки
        window.siteVersionOutputs = function() {
            const v = newValues();
            if (!current || validate(v) || (v.version === current.version && v.codename === current.codename)) return null;
            return buildOutputs().out;
        };

        $('verNewNum').addEventListener('input', render);
        $('verNewCode').addEventListener('input', render);
        [['bumpPatch', 'patch'], ['bumpMinor', 'minor'], ['bumpMajor', 'major']].forEach(function(b) {
            $(b[0]).addEventListener('click', function() {
                if (!current) return;
                $('verNewNum').value = bump(current.version, b[1]);
                render();
                $('verNewCode').focus();
            });
        });

        function buildOutputs() {
            const v = newValues();
            const out = {};
            TARGETS.forEach(function(t) {
                const text = texts[t.name];
                if (text == null || !readCurrent(text, t.kind)) return;
                out[t.name] = applyTo(text, t.kind, v.version, v.codename);
            });
            return { v: v, out: out };
        }

        $('applyBtnVer').addEventListener('click', async function() {
            const err = validate(newValues());
            if (err) { st(err, 'err'); return; }

            if (!dirHandle) {
                if (!supportsDir) { st('Прямая запись недоступна в этом браузере — используй «Скачать изменённые файлы».', 'err'); return; }
                try {
                    const dir = await window.showDirectoryPicker({ id: 'site-root', mode: 'readwrite' });
                    await useDir(dir);
                } catch (e) {
                    if (e.name === 'AbortError') { st('Сохранение отменено.', ''); return; }
                    st('Не получилось открыть папку: ' + e.message, 'err'); return;
                }
            }

            try {
                if (await dirHandle.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new Error('нет разрешения на запись');
                // Перечитываем файлы прямо перед записью, чтобы не затереть свежие правки
                texts = await readFromDir(dirHandle);
                const res = buildOutputs();
                const written = [];
                for (const name of Object.keys(res.out)) {
                    const fh = await dirHandle.getFileHandle(name);
                    const w = await fh.createWritable();
                    await w.write(res.out[name]);
                    await w.close();
                    written.push(name);
                }
                loadTexts(await readFromDir(dirHandle));
                if (window.refreshGitStatus) window.refreshGitStatus();
                if (window.refreshGhList) window.refreshGhList();
                st('Готово: версия ' + res.v.version + ' «' + res.v.codename + '» записана в ' + written.join(', ') + '. Осталось нажать «Закоммитить и запушить» ниже.', 'ok');
            } catch (e) {
                st('Не удалось сохранить: ' + e.message, 'err');
            }
        });

        $('downloadBtnVer').addEventListener('click', function() {
            const err = validate(newValues());
            if (err) { st(err, 'err'); return; }
            const res = buildOutputs();
            Object.keys(res.out).forEach(function(name, i) {
                setTimeout(function() {
                    const url = URL.createObjectURL(new Blob([res.out[name]], { type: 'text/html' }));
                    const a = document.createElement('a');
                    a.href = url; a.download = name;
                    document.body.appendChild(a); a.click(); a.remove();
                    URL.revokeObjectURL(url);
                }, i * 300);
            });
            st('Скачал ' + Object.keys(res.out).join(', ') + ' — замени ими файлы в корне сайта.', 'ok');
        });

        (async function init() {
            if (supportsDir) {
                try {
                    const dir = await idbGet('siteDirHandle');
                    if (dir) {
                        const perm = await dir.queryPermission({ mode: 'readwrite' });
                        if (perm === 'granted') {
                            await useDir(dir);
                            st('Работаю с папкой «' + dir.name + '» — сохранение пишет прямо в файлы.', 'ok');
                            return;
                        }
                        if (perm === 'prompt') {
                            pendingDir = dir;
                            $('grantBtnVer').style.display = 'inline-flex';
                        }
                    }
                } catch (e) { /* папка могла переехать — выберут заново */ }
            } else {
                $('pickDirBtnVer').style.display = 'none';
            }
            loadTexts(await readFromServer());
            if (current) {
                st(dirHandle ? '' : 'Версия прочитана с сервера. Для сохранения один раз выбери корневую папку сайта (где лежит footer.html).', 'ok');
            } else {
                st('Не получилось прочитать footer.html автоматически — выбери корневую папку сайта.', '');
            }
        })();
    })();
