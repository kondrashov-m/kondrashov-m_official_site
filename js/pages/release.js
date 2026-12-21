const FOOTER_RE = /(<span class="version-info" title="codename: )([^"]*)(">Версия )([^<]*)(<\/span>)/;
    const BERLOGA_RE = /('> kondrashov-m \| berloga )([^']*)(',)/;

    const supportsFSA = !!window.showOpenFilePicker;
    if (!supportsFSA) {
        document.getElementById('openFooterBtn').style.display = 'none';
        document.getElementById('openBerlogaBtn').style.display = 'none';
        document.getElementById('fallbackFooterLabel').style.display = 'inline-block';
        document.getElementById('fallbackBerlogaLabel').style.display = 'inline-block';
        setStatus('Твой браузер не поддерживает прямую запись файлов — используй загрузку/скачивание вручную.', '');
    }

    let footerHandle = null, footerText = null;
    let berlogaHandle = null, berlogaText = null;

    function setStatus(msg, cls) {
        const el = document.getElementById('status');
        el.textContent = msg;
        el.className = cls || '';
    }

    function refreshSaveState() {
        const ready = footerText !== null && berlogaText !== null;
        document.getElementById('saveBtn').disabled = !ready;
        document.getElementById('downloadBtn').disabled = !ready;
    }

    function loadFooter(text) {
        footerText = text;
        const m = text.match(FOOTER_RE);
        if (!m) {
            document.getElementById('footerCurrent').textContent = 'Не нашёл блок version-info в файле — проверь, тот ли это footer.html.';
            return;
        }
        document.getElementById('footerCurrent').innerHTML =
            'Сейчас: <code>codename ' + m[2] + '</code>, <code>версия ' + m[4] + '</code>';
        document.getElementById('footerDot').classList.add('loaded');
        if (!document.getElementById('newVersion').value) document.getElementById('newVersion').value = m[4];
        if (!document.getElementById('newCodename').value) document.getElementById('newCodename').value = m[2];
    }

    function loadBerloga(text) {
        berlogaText = text;
        const m = text.match(BERLOGA_RE);
        if (!m) {
            document.getElementById('berlogaCurrent').textContent = 'Не нашёл строку "berloga X.Y.Z" в файле — проверь, тот ли это berloga.html.';
            return;
        }
        document.getElementById('berlogaCurrent').innerHTML = 'Сейчас: <code>berloga ' + m[2] + '</code>';
        document.getElementById('berlogaDot').classList.add('loaded');
        if (!document.getElementById('newVersion').value) document.getElementById('newVersion').value = m[2];
    }

    document.getElementById('openFooterBtn').addEventListener('click', async function() {
        try {
            const [handle] = await window.showOpenFilePicker({
                types: [{ description: 'HTML', accept: { 'text/html': ['.html'] } }]
            });
            footerHandle = handle;
            const file = await handle.getFile();
            loadFooter(await file.text());
            refreshSaveState();
        } catch (e) {
            if (e.name !== 'AbortError') setStatus('Не удалось открыть footer.html: ' + e.message, 'err');
        }
    });

    document.getElementById('openBerlogaBtn').addEventListener('click', async function() {
        try {
            const [handle] = await window.showOpenFilePicker({
                types: [{ description: 'HTML', accept: { 'text/html': ['.html'] } }]
            });
            berlogaHandle = handle;
            const file = await handle.getFile();
            loadBerloga(await file.text());
            refreshSaveState();
        } catch (e) {
            if (e.name !== 'AbortError') setStatus('Не удалось открыть berloga.html: ' + e.message, 'err');
        }
    });

    document.getElementById('fallbackFooterInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function() { loadFooter(reader.result); refreshSaveState(); };
        reader.readAsText(file);
    });

    document.getElementById('fallbackBerlogaInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function() { loadBerloga(reader.result); refreshSaveState(); };
        reader.readAsText(file);
    });

    function buildOutputs() {
        const newVersion = document.getElementById('newVersion').value.trim();
        const newCodename = document.getElementById('newCodename').value.trim();
        if (!newVersion) { setStatus('Укажи новую версию.', 'err'); return null; }
        if (!newCodename) { setStatus('Укажи новый коднейм.', 'err'); return null; }

        const newFooterText = footerText.replace(FOOTER_RE, function(_, p1, _codename, p3, _version, p5) {
            return p1 + newCodename + p3 + newVersion + p5;
        });
        const newBerlogaText = berlogaText.replace(BERLOGA_RE, function(_, p1, _version, p3) {
            return p1 + newVersion + p3;
        });
        return { newFooterText, newBerlogaText, newVersion, newCodename };
    }

    async function writeHandle(handle, text) {
        const perm = await handle.requestPermission({ mode: 'readwrite' });
        if (perm !== 'granted') throw new Error('нет разрешения на запись');
        const writable = await handle.createWritable();
        await writable.write(text);
        await writable.close();
    }

    function downloadText(name, text) {
        const blob = new Blob([text], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    document.getElementById('saveBtn').addEventListener('click', async function() {
        const out = buildOutputs();
        if (!out) return;

        if (footerHandle && berlogaHandle) {
            try {
                await writeHandle(footerHandle, out.newFooterText);
                await writeHandle(berlogaHandle, out.newBerlogaText);
                footerText = out.newFooterText;
                berlogaText = out.newBerlogaText;
                loadFooter(footerText);
                loadBerloga(berlogaText);
                setStatus('Сохранено: версия ' + out.newVersion + ', коднейм ' + out.newCodename + ' — не забудь закоммитить и запушить.', 'ok');
                return;
            } catch (e) {
                setStatus('Не удалось сохранить напрямую (' + e.message + '), скачиваю файлы.', 'err');
                downloadText('footer.html', out.newFooterText);
                downloadText('berloga.html', out.newBerlogaText);
                return;
            }
        }

        downloadText('footer.html', out.newFooterText);
        downloadText('berloga.html', out.newBerlogaText);
        setStatus('Файлы скачаны — замени ими footer.html и berloga.html вручную, затем закоммить и запушь.', 'ok');
    });

    document.getElementById('downloadBtn').addEventListener('click', function() {
        const out = buildOutputs();
        if (!out) return;
        downloadText('footer.html', out.newFooterText);
        downloadText('berloga.html', out.newBerlogaText);
    });
