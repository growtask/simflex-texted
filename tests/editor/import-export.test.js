import { group, test, eq, ok, wait } from '../harness.js';
import { make, Ted } from '../helpers.js';

group("Результат импорта изображения и большого блока кода", () => {
  test('картинка внутри абзаца — отдельным блоком «Изображение» между частями текста; опасный адрес отбрасывается', () => {
    const out = Ted.clean('<p>До <img src="/uf/images/x.webp" alt="Кот"> после</p><p><a href="/big.jpg"><img src="/uf/images/y.webp" alt=""></a></p><p>текст <span><img src="javascript:alert(1)"></span></p>');
    eq(out.split('\n').map((l) => l.replace(/ loading="lazy"/, '')).join('|'),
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
});
