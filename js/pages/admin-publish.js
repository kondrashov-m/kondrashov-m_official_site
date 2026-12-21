// ===== Вкладка «Версия»: публикация =====
    // Кнопка «Запушить» делает то же, что руками в папке сайта:
    //   git add .  →  git commit -m "<текст>"  →  git pull  →  git push
    // Браузер сам запускать git не умеет, это делает помощник tools/admin_server.py
    // (стартует вместе с Windows, работает в фоне на localhost:8787).
    (function() {
        const PORT = 8787;
        const onHelper = location.protocol === 'http:' && location.port === String(PORT) &&
            (location.hostname === 'localhost' || location.hostname === '127.0.0.1');
        const API = onHelper ? '' : 'http://localhost:' + PORT;
        const $ = function(id) { return document.getElementById(id); };
        let state = null;

        function esc(s) {
            return String(s).replace(/[&<>"]/g, function(ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; });
        }
        function log(text) { $('gitLog').textContent = text || ''; $('gitLog').hidden = !text; }

        function suggestion() {
            const v = window.siteVersionInfo && window.siteVersionInfo();
            return v && v.version ? 'release: версия ' + v.version + (v.codename ? ' «' + v.codename + '»' : '') : 'что поменял';
        }

        function refreshButton() {
            $('gitMsg').placeholder = suggestion();
            const has = state && (state.files.length || state.ahead);
            $('gitPushBtn').disabled = !has || !$('gitMsg').value.trim();
        }

        function render() {
            $('gitDot').className = 'git-dot on';
            const n = state.files.length;
            $('gitHeadText').innerHTML = 'Ветка <code>' + esc(state.branch) + '</code> · ' +
                (n ? 'изменённых файлов: <b>' + n + '</b>' : 'изменений нет') +
                (state.ahead ? ' · <span style="color:#ffc107">не запушено коммитов: ' + state.ahead + '</span>' : '') +
                '<br><span style="opacity:.6">последний коммит: ' + esc(state.last) + '</span>';
            $('gitHelp').hidden = true;
            $('gitBody').hidden = false;
            $('gitChanges').style.display = n ? '' : 'none';
            $('gitChangesSummary').textContent = 'Что уйдёт в коммит (' + n + ')';
            $('gitFiles').innerHTML = state.files.map(function(f) {
                const isNew = f.code === '??' || f.code === 'A' || f.code === '?';
                const cls = isNew ? 'new' : (f.code === 'D' ? 'del' : '');
                return '<div class="git-file ro"><span class="code ' + cls + '">' + esc(isNew ? 'new' : f.code) + '</span><code>' + esc(f.path) + '</code></div>';
            }).join('');
            refreshButton();
        }

        function offline(reason) {
            state = null;
            $('gitDot').className = 'git-dot off';
            $('gitHeadText').textContent = 'Помощник не запущен';
            $('gitBody').hidden = true;
            $('gitHelp').hidden = false;
            $('gitHelp').innerHTML = reason ||
                'Запусти <code>start_admin.bat</code> в папке сайта — помощник включится и откроет эту страницу. ' +
                'Чтобы больше никогда не запускать его руками, один раз запусти <code>tools\\install_autostart.bat</code>: ' +
                'помощник будет тихо стартовать вместе с Windows.';
        }

        async function loadStatus() {
            if (!onHelper) {
                // Админка открыта файлом или с живого сайта — проверяем, жив ли помощник, и переходим на него
                try {
                    const r = await fetch(API + '/__git/ping', { cache: 'no-store' });
                    if (r.ok) {
                        const isLocalPage = location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
                        if (isLocalPage) {
                            location.replace(API + '/admin.html#version');
                            return;
                        }
                        offline('Помощник работает. Пушить можно из админки на компе: ' +
                            '<a href="' + API + '/admin.html#version">открыть её</a>.');
                        return;
                    }
                } catch (e) { /* не запущен */ }
                offline();
                return;
            }
            try {
                const r = await fetch('/__git/status', { cache: 'no-store' });
                const data = await r.json();
                if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
                state = data;
                render();
            } catch (e) {
                if (e instanceof TypeError) { offline(); return; }
                offline('Ошибка git: ' + esc(e.message));
            }
        }
        window.refreshGitStatus = loadStatus;

        $('gitMsg').addEventListener('input', refreshButton);
        $('gitMsg').addEventListener('keydown', function(e) { if (e.key === 'Enter' && !$('gitPushBtn').disabled) $('gitPushBtn').click(); });
        $('gitRefreshBtn').addEventListener('click', loadStatus);
        ['verNewNum', 'verNewCode'].forEach(function(id) { $(id).addEventListener('input', refreshButton); });

        $('gitPushBtn').addEventListener('click', async function() {
            const btn = $('gitPushBtn');
            const message = $('gitMsg').value.trim();
            if (!message) return;
            btn.disabled = true;
            btn.textContent = '⏳ Пушу…';
            setStatus('statusGit', '', '');
            log('');
            try {
                const r = await fetch('/__git/commit-push', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'X-Admin': '1' },
                    body: JSON.stringify({ message: message })
                });
                const data = await r.json();
                if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
                log(data.log);
                setStatus('statusGit', '✅ Запушено — сайт обновится через минуту-другую.', 'ok');
                $('gitMsg').value = '';
                state = data.status;
                render();
            } catch (e) {
                if (e instanceof TypeError) { offline(); return; }
                log(e.message);
                setStatus('statusGit', '❌ Не получилось — подробности ниже.', 'err');
                loadStatus();
            } finally {
                btn.textContent = '🚀 Запушить';
                refreshButton();
            }
        });

        if (location.hash === '#version' && window.activateTab) window.activateTab('version');
        loadStatus();
    })();
