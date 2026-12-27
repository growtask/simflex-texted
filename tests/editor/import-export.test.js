import { group, test, eq, ok, wait } from '../harness.js';
import { make, Ted } from '../helpers.js';

group("Результат импорта изображения и большого блока кода", () => {
  test('картинка внутри абзаца — отдельным блоком «Изображение» между частями текста; опасный адрес отбрасывается', () => {
    const out = Ted.clean('<p>До <img src="/uf/images/x.webp" alt="Кот"> после</p><p><a href="/big.jpg"><img src="/uf/images/y.webp" alt=""></a></p><p>текст <span><img src="javascript:alert(1)"></span></p>');
    eq(out.split('\n').map((l) => l.replace(/ loading="lazy"( decoding="async")?/, '')).join('|'),
      '<p>До</p>|<figure class="ted-media ted-media--image"><img src="/uf/images/x.webp" alt="Кот"></figure>|<p>после</p>|<figure class="ted-media ted-media--image"><img src="/uf/images/y.webp" alt=""></figure>|<p>текст</p>');
  });
  test('код на 2000 строк загружается и собирается быстро (Safari: было 28 с)', () => {
    const code = Array.from({ length: 2000 }, (_, i) => `const value${i} = compute(${i}, "text") + 1; // line ${i}`).join('\n');
    const ed = make('<p>x</p>', {}, { width: 1000 });
    const t = performance.now();
    ed.setHTML(`<pre data-lang="js"><code>${code.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>`);
    const html = ed.getHTML();
    const ms = performance.now() - t;
    ok(html.includes('line 1999'), 'весь код на месте');
    ok(ms < 2000, `за ${Math.round(ms)} мс`);
    ed.destroy();
  });
});

group("Медиа из старых статей", () => {
  test('картинка TinyMCE с адресом от админки и пробелами / кириллицей в имени — блок «Изображение» с адресом от корня', () => {
    const out = Ted.clean('<p><img src="../../../uf/доставка 3.webp" width="739" height="311"></p><p><img src="../../../uf/Frame 802 (1)_x.webp"></p>');
    ok(out.includes('src="/uf/%D0%B4%D0%BE%D1%81%D1%82%D0%B0%D0%B2%D0%BA%D0%B0%203.webp"'), out);
    ok(out.includes('src="/uf/Frame%20802%20(1)_x.webp"'), out);
    eq((out.match(/ted-media--image/g) || []).length, 2);
  });
});

group("Перенос статьи через Markdown и JSON", () => {
  const MD = '# Заголовок\n\nАбзац с **жирным** и [ссылкой](https://example.com).\n\n## Раздел\n\n- один\n- два\n  - вложенный\n\n- [ ] задача\n- [x] готово\n\n> [!WARNING] Важно\n> Текст выноски\n\n```js\nconst a = 1;\n```\n\n| Город | Цена |\n| --- | --- |\n| Москва | 100 |\n\n---\n\nКонец <script>alert(1)</script>';
  test('Ted.fromMarkdown: заголовки, оформление, списки, чек-лист, выноска, код, таблица, линия; HTML из текста — текстом', () => {
    const html = Ted.fromMarkdown(MD);
    for (const part of ['<h2>Заголовок</h2>', '<strong>жирным</strong>', '<a href="https://example.com">ссылкой</a>', '<h3>Раздел</h3>', '<ul class="ted-checklist">', 'class="ted-checked"', '<blockquote class="ted-callout"><p><strong>Важно</strong></p><p>Текст выноски</p></blockquote>', 'data-lang="js"', '<th>Город</th>', '<hr>', 'Конец &lt;script&gt;']) ok(html.includes(part), part + ' — ' + html);
    ok(!/<script/.test(html), 'без скриптов');
  });
  test('Markdown туда и обратно: Ted.toMarkdown(Ted.fromMarkdown(md)) снова собирается в тот же HTML', () => {
    const html = Ted.fromMarkdown(MD);
    eq(Ted.fromMarkdown(Ted.toMarkdown(html)), html);
  });
  test('общие примеры с сервером (tests/json/vectors.json, 30.11): браузер собирает из JSON тот же HTML, что ждёт PHP (Blocks::fromJson)', async () => {
    const { blocksToHtml } = await import('../../resources/js/core/blocks-json.js');
    const data = await (await fetch(new URL('../json/vectors.json', import.meta.url))).json();
    ok(data.length > 30, 'примеров ' + data.length);
    for (const v of data) {
      const skipped = [];
      eq(blocksToHtml(v.blocks, skipped), v.html, v.name + ' — пересоберите: php bin/make-json-vectors.php (и проверьте <Тип>Json.php)');
      eq(JSON.stringify(skipped), JSON.stringify(v.skipped), v.name + ': пропущенные виды');
    }
  });
  test('JSON туда и обратно без потерь: Ted.toBlocks → Ted.fromBlocks', () => {
    const html = Ted.fromMarkdown(MD);
    const blocks = Ted.toBlocks(html);
    ok(blocks.some((b) => b.type === 'h2' && b.text === 'Заголовок') && blocks.some((b) => b.type === 'hr'), JSON.stringify(blocks).slice(0, 200));
    eq(Ted.fromBlocks(blocks), html);
    ok(Ted.fromBlocks([{ type: 'markdown', text: '## Раздел\n\n- пункт' }]).includes('<h3>Раздел</h3>'), 'блок markdown');
  });
  test('вставка Markdown обычным текстом — блоками; обычный текст — абзацами', () => {
    const ed = make('<p><br></p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    ed.focus();
    const r = document.createRange(); r.setStart(p, 0); r.collapse(true);
    getSelection().removeAllRanges(); getSelection().addRange(r);
    const dt = new DataTransfer();
    dt.setData('text/plain', '## Раздел\n\n- один\n- два');
    ed.editable.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    ok(/<h3>Раздел<\/h3>/.test(ed.getInnerHTML()) && /<ul>/.test(ed.getInnerHTML()), ed.getInnerHTML());
    ed.destroy();
  });
  test('загрузка заменяет статью, «Отменить» (Ctrl+Z) возвращает прежнюю; неизвестные блоки — в сообщении', async () => {
    const { toHtml, replaceDoc } = await import('../../resources/js/ui/exchange.js');
    const ed = make('<p>старая статья</p>', {}, { width: 1000 });
    const said = [];
    ed.toast = (m) => said.push(m);
    const { html, skipped } = toHtml('json', JSON.stringify({ blocks: [{ type: 'h2', text: 'Новая' }, { type: 'spoiler', text: 'x' }] }));
    replaceDoc(ed, html, skipped);
    eq(ed.getInnerHTML(), '<h2>Новая</h2>');
    ok(/spoiler/.test(said.join(' ')), said.join(' | '));
    ed.history.undo();
    eq(ed.getInnerHTML(), '<p>старая статья</p>', 'вернулась');
    eq(toHtml('json', 'не json').error, 'Файл не похож на JSON');
    ed.destroy();
  });
  test('«Ещё»: «Скопировать промт», «Загрузить» (JSON или Markdown), «Выгрузить ▸»; промт описывает блоки из block.json', async () => {
    const { aiPrompt } = await import('../../resources/js/ui/exchange.js');
    const ed = make('<p>x</p>', {}, { width: 1000 });
    ed.toolbar.openMoreMenu();
    const labels = [...ed.popover.el.querySelectorAll('.ted-ui-item')].map((i) => i.textContent.trim());
    eq(labels.filter((l) => /промт|Загрузить|Выгрузить|Очистить/.test(l)).join(','), 'Скопировать промт,Загрузить .md или .json,Загрузить из Word,Выгрузить в Markdown,Выгрузить в JSON,Выгрузить в Word,Очистить всё');
    ok(!labels.includes('Нейросети'), 'без отдельного подменю «Нейросети»');
    ed.popover.close();
    const p = aiPrompt();
    ok(p.includes('"type": "steps"') && p.includes('"type": "image"') && p.includes('> [!NOTE]') && p.includes('texted-blocks'), 'промт');
    ed.destroy();
  });
});

group("Печать и независимость экземпляров", () => {
  test('другая вкладка с тем же документом: предупреждение; там сохранили — сохранение здесь сначала спрашивает', async () => {
    const { Presence } = await import('../../resources/js/core/presence.js');
    const events = [];
    const p = new Presence('test-doc-' + Math.random(), (t) => events.push(t));
    p.receive({ type: 'hello', from: 'x1', page: 'другая' });
    p.receive({ type: 'here', from: 'x2', page: 'другая' });
    eq(events.join(), 'other', 'одно предупреждение');
    p.receive({ type: 'hello', from: 'x3', page: p.constructor.name && undefined });
    p.receive({ type: 'saved', from: 'x1', page: 'другая' });
    ok(p.otherSaved && events.includes('saved'));
    const ed = make('<p>x</p>', { onSave: () => Promise.resolve(), previewMode: false }, { width: 1000 });
    const said = [];
    ed.toast = (m, o) => { said.push({ m, o }); return null; };
    ed.presence = p;
    let saves = 0;
    ed.options.onSave = () => { saves++; return Promise.resolve(); };
    ed.save();
    eq(saves, 0, 'не сохранено без подтверждения');
    ok(/перезаписать/.test(said.at(-1).m) && said.at(-1).o.action === 'Сохранить');
    said.at(-1).o.onAction();
    await wait(10);
    eq(saves, 1, 'сохранено после «Сохранить»');
    ok(!p.otherSaved, 'после своего сохранения — снова обычно');
    p.destroy();
    ed.destroy();
  });
  // «Правит одна» (29.11): две вкладки — два редактора, связанные поддельным каналом (на одной странице вкладки друг друга не видят)
  const linkTabs = (a, b) => {
    for (const [x, y, page] of [[a, b, 'вкладка-b'], [b, a, 'вкладка-a']]) {
      x.presence.channel?.close();
      x.presence.channel = { postMessage: (m) => setTimeout(() => y.presence && y.presence.receive({ ...m, page })), close() {} };
    }
  };
  /** Ответ «вкладки» идёт через таймеры: ждём событие, а не постоянную паузу (на нагруженной машине 30 мс мало). */
  const until = async (done) => { for (let i = 0; i < 100 && !done(); i++) await wait(20); };
  test('правит одна вкладка (29.11): вторая — просмотр с надписью и «Править здесь»; по кнопке правки переходят туда, первая — в просмотр без сохранения; закрыли — снова «Редактировать»', async () => {
    let saves = 0;
    const onSave = () => { saves++; return Promise.resolve(); };
    const A = make('<p>старое</p>', { onSave }, { width: 1000 });
    const B = make('<p>старое</p>', { onSave }, { width: 1000 });
    try {
      linkTabs(A, B);
      A.presence.since = 1; B.presence.since = 2;
      B.presence.send('hello');
      await until(() => B.tabLocked);
      eq(A.mode, 'edit', 'первая правит');
      ok(B.tabLocked && B.mode === 'view', 'вторая — просмотр');
      eq(B.toolbar.stats.textContent, 'Статьёй правят в другой вкладке');
      eq(B.toolbar.modeBtn.getAttribute('aria-label'), 'Править здесь');
      A.setHTML('<p>несохранённое в первой</p>');
      B.toolbar.modeBtn.click();
      await until(() => B.mode === 'edit' && A.tabLocked);
      eq(B.mode, 'edit', 'вторая правит');
      ok(/несохранённое в первой/.test(B.getInnerHTML()), 'правки первой переданы');
      ok(B.lastHTML !== B.savedHTML, 'переданное остаётся несохранённым');
      ok(A.tabLocked && A.mode === 'view', 'первая — просмотр');
      eq(saves, 0, 'уход первой в просмотр ничего не сохранил');
      eq(A.toolbar.modeBtn.getAttribute('aria-label'), 'Править здесь');
      B.presence.destroy();
      B.presence = null;
      await until(() => !A.tabLocked);
      ok(!A.tabLocked, 'вторую закрыли — первая свободна');
      eq(A.toolbar.modeBtn.getAttribute('aria-label'), 'Редактировать');
      A.setMode('edit');
      eq(A.mode, 'edit');
    } finally { A.destroy(); B.destroy(); }
  });
  test('правит одна вкладка в админке (previewMode: false): занятая вкладка всё равно в просмотре, двойной клик забирает правку', async () => {
    const A = make('<p>a</p>', { previewMode: false }, { width: 1000 });
    const B = make('<p>a</p>', { previewMode: false }, { width: 1000 });
    try {
      linkTabs(A, B);
      A.presence.since = 1; B.presence.since = 2;
      B.presence.send('hello');
      await until(() => B.tabLocked);
      ok(B.mode === 'view' && B.tabLocked, 'вторая — просмотр');
      B.setMode('edit');   // двойной клик и Ctrl+Shift+P идут сюда же
      await until(() => B.mode === 'edit' && A.tabLocked);
      ok(B.mode === 'edit' && A.mode === 'view' && A.tabLocked, 'правка перешла во вторую');
    } finally { A.destroy(); B.destroy(); }
  });
  test('печать в просмотре (29.11): принтер слева от «Редактировать», рядом с ней; нажатие — кадр печати; «только просмотр» — печать есть, правки нет', async () => {
    const ed = make('<h2>Заголовок</h2><p>текст</p>', { mode: 'view' }, { width: 1000 });
    try {
      ed.updateState?.();
      const tb = ed.toolbar;
      eq(tb.el.dataset.variant, 'view');
      const btns = [...tb.el.children].filter((c) => c.matches('button'));
      eq(btns.map((b) => b.getAttribute('aria-label')).join('|'), 'Печать и PDF|Редактировать');
      // offsetLeft — без transform: кнопки шапки плавно переезжают при смене набора
      const [pr, edit] = btns.map((b) => ({ left: b.offsetLeft, right: b.offsetLeft + b.offsetWidth }));
      ok(edit.left - pr.right <= 4, `кнопки рядом: зазор ${edit.left - pr.right}`);
      ok(tb.stats.offsetLeft + tb.stats.offsetWidth <= pr.left + 1, 'сводка слева');
      let printed = 0;
      const origOpen = Document.prototype.open;
      tb.printBtn.click();
      const frame = document.querySelector('iframe[data-ted-print]');
      ok(frame && frame.contentDocument.querySelector('.ted-content h2'), 'кадр печати со статьёй');
      if (frame) { frame.contentWindow.print = () => { printed++; }; frame.remove(); }
      void origOpen; void printed;
      ed.setReadOnly(true);
      ed.updateState?.();
      eq(tb.el.dataset.variant, 'viewRo');
      ok(tb.printBtn.isConnected && !tb.modeBtn.isConnected, 'только просмотр: печать есть, «Редактировать» нет');
    } finally { ed.destroy(); }
  });
  test('печать: страница A4 со стилями сайта, аккордеон раскрыт, служебное скрыто; окно печати браузера', async () => {
    const { printDoc } = await import('../../resources/js/ui/exchange.js');
    const ed = make('<h2>Заголовок</h2><div class="ted-accordion"><details class="ted-accordion__item"><summary class="ted-accordion__q">В</summary><div class="ted-accordion__body"><p>ответ</p></div></details></div><p>x</p>', {}, { width: 1000 });
    const orig = window.HTMLIFrameElement.prototype;
    printDoc(ed);
    const frame = document.querySelector('iframe[title="Печать"]');
    ok(frame, 'кадр печати');
    const doc = frame.contentDocument;
    frame.contentWindow.print = () => {};
    ok(/@page \{ size: A4/.test(doc.querySelector('style').textContent), 'A4');
    ok(doc.querySelector('details').open, 'аккордеон раскрыт');
    ok(doc.querySelector('.ted-content h2'), 'статья в кадре');
    frame.remove();
    void orig;
    ed.destroy();
  });

  test('название документа (title, 30.11): печать начинается с h1 и названия в <title>; setTitle меняет на лету; без title — как раньше', async () => {
    const { printDoc } = await import('../../resources/js/ui/exchange.js');
    const ed = make('<h2>Раздел</h2><p>x</p>', { title: 'Выставление КП' }, { width: 1000 });
    try {
      printDoc(ed);
      let frame = document.querySelector('iframe[data-ted-print]');
      frame.contentWindow.print = () => {};
      let doc = frame.contentDocument;
      eq(doc.querySelector('.ted-content').firstElementChild.outerHTML, '<h1 class="ted-print-title">Выставление КП</h1>', 'первым — название');
      eq(doc.title, 'Выставление КП', 'имя PDF по умолчанию');
      frame.remove();
      ed.setTitle('Глоссарий <новый>');
      printDoc(ed);
      frame = document.querySelector('iframe[data-ted-print]');
      frame.contentWindow.print = () => {};
      doc = frame.contentDocument;
      eq(doc.querySelector('.ted-print-title').textContent, 'Глоссарий <новый>', 'новое название, текстом');
      frame.remove();
      ed.setTitle('');
      printDoc(ed);
      frame = document.querySelector('iframe[data-ted-print]');
      frame.contentWindow.print = () => {};
      ok(!frame.contentDocument.querySelector('.ted-print-title'), 'без названия — без заголовка');
      frame.remove();
    } finally { ed.destroy(); }
  });

  test('имя файла выгрузки по-русски (30.11): «Глоссарий: термины» → «Глоссарий термины»; недопустимые знаки убраны; пусто — statya', async () => {
    const { exportName } = await import('../../resources/js/ui/exchange.js');
    const n = (title, fileName) => exportName({ options: { title, fileName } });
    eq(n('Глоссарий: термины'), 'Глоссарий термины');
    eq(n('a/b' + String.fromCharCode(92) + 'c*?"<>|d.'), 'a b c d');
    eq(n(''), 'statya');
    eq(n('', 'page-name'), 'page-name', 'без названия — fileName');
    eq(n('я'.repeat(150)).length, 100, 'до 100 знаков');
  });

  test('Word и Markdown с названием (30.11): Word начинается с заголовка 1, Markdown — со строки «# Название»; файлы — по названию', async () => {
    const { exportMarkdown, exportWord } = await import('../../resources/js/ui/exchange.js');
    const { unzip } = await import('../../resources/js/core/docx.js');
    const ed = make('<h2>Раздел</h2><p>Текст</p>', { title: 'Глоссарий: термины' }, { width: 1000 });
    const got = [];
    const realUrl = URL.createObjectURL;
    const realClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (blob) => { got.push({ blob }); return 'blob:x'; };
    HTMLAnchorElement.prototype.click = function () { got[got.length - 1].name = this.download; };
    try {
      exportMarkdown(ed);
      await exportWord(ed);
      eq(got.map((g) => g.name).join(), 'Глоссарий термины.md,Глоссарий термины.docx');
      ok((await got[0].blob.text()).startsWith('# Глоссарий: термины' + String.fromCharCode(10, 10)), 'Markdown: первой строкой название');
      const files = unzip(await got[1].blob.arrayBuffer());
      const xml = new TextDecoder().decode(await files.get('word/document.xml')());
      const first = new DOMParser().parseFromString(xml, 'application/xml').getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'p')[0];
      ok(first && first.innerHTML.includes('Heading1') && first.textContent.includes('Глоссарий: термины'), 'Word: первым абзацем — заголовок 1 с названием');
      const core = new TextDecoder().decode(await files.get('docProps/core.xml')());
      ok(core.includes('<dc:title>Глоссарий: термины</dc:title>'), 'Word: название в свойствах файла');
    } finally { URL.createObjectURL = realUrl; HTMLAnchorElement.prototype.click = realClick; ed.destroy(); }
  });
});
