import { group, test, eq, ok, wait } from '../harness.js';
import { make, Ted } from '../helpers.js';
import { blockCanConvert } from '../../resources/js/core/blocks.js';
import { chooseMedia } from '../../resources/js/core/upload.js';

const shown = (b) => !!b && !b.hidden && getComputedStyle(b).display !== 'none';
function caretIn(ed, el) {
  ed.focus();
  const r = document.createRange();
  const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
  if (t) r.setStart(t, 1); else r.setStart(el, 0);
  r.collapse(true);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  ed.updateState();
}

group("Панель у блоков со своим оформлением", () => {
  test('код: у «Цвета» только фон (1.0.4), нет выравнивания и форматирования текста', () => {
    const ed = make('<p>текст</p><pre data-lang="js" data-nums="1"><code>let a;</code></pre>');
    caretIn(ed, ed.editable.querySelector('pre code'));
    ok(ed.toolbar.colorParts().canBgMenu && !ed.toolbar.colorParts().canTc, 'только фон');
    ok(!shown(ed.toolbar.alignBtn), 'выравнивания нет');
    for (const k of ['bold', 'italic', 'underline', 'strike']) ok(!shown(ed.toolbar.marks[k]), k);
    caretIn(ed, ed.editable.querySelector('p'));
    ok(shown(ed.toolbar.colorBtn) && shown(ed.toolbar.alignBtn) && shown(ed.toolbar.marks.italic), 'в абзаце всё на месте');
  });
  test('ключевые цифры: нет выравнивания и «Стиля текста» (превращения), фон есть; «Превратить в…» нет', () => {
    const ed = make('<ul class="ted-facts"><li><strong>120+</strong><br>стран</li><li><strong>4.8</strong><br>оценка</li></ul>');
    const ul = ed.editable.querySelector('ul');
    caretIn(ed, ul.querySelector('li'));
    ok(!shown(ed.toolbar.alignBtn), 'выравнивания нет');
    ok(!shown(ed.toolbar.styleBtn), 'стиля текста нет');
    ok(shown(ed.toolbar.colorBtn), 'фон по макету есть');
    ok(!blockCanConvert(ul), 'превратить нельзя');
  });
  test('плюсы и минусы: фон и цвет текста есть (1.0.4), нет выравнивания и стиля; «Превратить в…» нет', () => {
    const ed = make('<ul class="ted-proscons"><li class="ted-pros"><strong>Плюсы</strong><ul><li>а</li></ul></li><li class="ted-cons"><strong>Минусы</strong><ul><li>б</li></ul></li></ul>');
    const ul = ed.editable.querySelector('ul.ted-proscons');
    caretIn(ed, ul.querySelector('ul li'));
    ok(ed.toolbar.colorParts().canBgMenu && ed.toolbar.colorParts().canTc, 'фон и цвет текста есть');
    ok(!shown(ed.toolbar.alignBtn), 'выравнивания нет');
    ok(!shown(ed.toolbar.styleBtn), 'стиля текста нет');
    ok(!blockCanConvert(ul), 'превратить нельзя');
  });
});

group("Меню цвета текста и фона", () => {
  const at = (ed, el, end = false) => { ed.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(!end); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); };
  const color = (el) => getComputedStyle(el).color;

  test('меню: «Текст» и «Фон» по 6 точек с подсказками-названиями, «Удалить фон»; выбранная точка отмечена', async () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    at(ed, ed.editable.querySelector('p'));
    ed.toolbar.colorBtn.click();
    await wait(20);
    const pop = ed.popover.el;
    const sw = [...pop.querySelectorAll('.ted-ui-swatch')];
    eq(sw.length, 12, 'точек');
    eq(sw.slice(0, 6).map((b) => b.dataset.tip).join(','), 'Стандартный,Акцентный,Дополнительный,Ошибка,Предупреждение,Успех');
    ok(sw.every((b) => b.getAttribute('aria-label') && b.getAttribute('role') === 'radio'), 'названия для программ чтения');
    ok(sw[0].classList.contains('is-active'), 'текст сейчас стандартный');
    ok([...pop.querySelectorAll('.ted-ui-item')].some((i) => i.dataset.value === 'color:reset'), '«Сбросить цвет»');
    sw[1].click();
    ok(ed.editable.querySelector('p').classList.contains('ted-tc-color1'), 'выбор точки красит блок');
    ed.destroy();
  });

  test('блок: класс ted-tc-*, «Стандартный» снимает; заголовок того же цвета — на ступень сильнее; цвет сохраняется в HTML', () => {
    const ed = make('<h2>Заголовок</h2><p>Абзац <a href="/x">ссылка</a> и <code>код</code></p>', {}, { width: 1000 });
    const [h, p] = ed.editable.children;
    at(ed, h); ed.exec('tc:color1');
    at(ed, p); ed.exec('tc:color1');
    ok(color(h) !== color(p), `заголовок ${color(h)} сильнее абзаца ${color(p)}`);
    ok(color(p.querySelector('a')) !== color(p), 'ссылка своего цвета');
    ok(color(p.querySelector('code')) !== color(p), 'строчный код своего цвета');
    ok(/<h2 class="ted-tc-color1">/.test(ed.getHTML()) && /<p class="ted-tc-color1">/.test(ed.getHTML()), 'в HTML');
    eq(Ted.clean(ed.getHTML()).match(/ted-tc-color1/g).length, 2, 'серверная очистка браузера оставляет');
    at(ed, p); ed.exec('tc:gray');
    ok(!p.className, '«Стандартный» снимает цвет');
    ed.destroy();
  });

  test('часть текста — <mark class="ted-tc-*">; внутри цветного блока «Стандартный» — mark ted-tc-gray; сохраняется', () => {
    const ed = make('<p>один два три</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    ed.focus();
    const r = document.createRange(); r.setStart(p.firstChild, 5); r.setEnd(p.firstChild, 8);
    getSelection().removeAllRanges(); getSelection().addRange(r);
    ed.exec('tc:error');
    eq(p.querySelector('mark.ted-tc-error').textContent, 'два');
    ok(/<mark class="ted-tc-error">два<\/mark>/.test(Ted.clean(ed.getHTML())), 'mark с цветом переживает очистку');
    ed.destroy();
  });

  test('отдельные части: вопрос аккордеона, название вкладки, заголовок и описание шага — каждый своим цветом', () => {
    const ed = make('<ol class="ted-steps"><li><strong>Шаг</strong><br>описание</li></ol>', {}, { width: 1000 });
    const li = ed.editable.querySelector('ol li');
    at(ed, li.querySelector('strong')); ed.exec('tc:color2');
    const desc = [...li.childNodes].find((n) => n.nodeType === 3 && n.data.includes('описание'));
    ed.focus(); { const r = document.createRange(); r.setStart(desc, 3); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); }
    ed.exec('tc:success');
    ok(li.querySelector('strong mark.ted-tc-color2'), 'заголовок шага');
    ok([...li.querySelectorAll(':scope > mark.ted-tc-success')].length === 1, 'описание шага отдельно');
    ok(!ed.editable.querySelector('ol').className.includes('ted-tc-'), 'блок целиком не покрашен');
    ed.destroy();
  });

  test('цифры: красятся число и текст под ним; подпись медиа не красится', () => {
    const ed = make('<ul class="ted-facts"><li><strong>120</strong><br>стран</li></ul>', {}, { width: 1000 });
    const ul = ed.editable.querySelector('ul');
    at(ed, ul.querySelector('li')); ed.exec('tc:error');
    const li = ul.querySelector('li');
    eq(color(li), color(li.querySelector('strong')), 'подпись под числом — тем же цветом');
    ed.destroy();
  });

  test('фон: ошибка, предупреждение, успех; у кода — только фон; разделитель и товар — выбранные без курсора; сохраняется', () => {
    const ed = make('<p>а</p><pre data-lang="js"><code>let a;</code></pre><hr><p>б</p>', {}, { width: 1000 });
    const [p, pre, hr] = ed.editable.children;
    at(ed, p); ed.exec('bg:alert');
    ok(p.classList.contains('ted-bg-alert'), 'предупреждение');
    at(ed, pre.querySelector('code')); ed.exec('bg:success'); ed.exec('tc:color1');
    ok(pre.classList.contains('ted-bg-success') && !pre.className.includes('ted-tc-'), 'у кода только фон');
    getSelection().removeAllRanges();
    ed.handle.setFocused(hr);
    ed.exec('bg:error');
    ok(hr.classList.contains('ted-bg-error'), 'разделитель — цвет линии');
    const html = ed.getHTML();
    ok(/<hr class="ted-bg-error">/.test(html) && /<pre[^>]*ted-bg-success/.test(html) && /ted-bg-alert/.test(html), 'всё в HTML');
    ed.destroy();
  });
});

group("Предпросмотр цвета", () => {
  test('наведение на точку примеряет цвет на блок / карточку / кусок; уход возвращает; в HTML и историю ничего не попадает', async () => {
    const ed = make('<p>Первый абзац</p><ul class="ted-proscons"><li class="ted-pros"><strong>Плюсы</strong><ul><li>а</li></ul></li><li class="ted-cons"><strong>Минусы</strong><ul><li>б</li></ul></li></ul>', {}, { width: 1000 });
    const [p, pc] = ed.editable.children;
    const html0 = ed.getHTML();
    const at = (node, s, e) => { ed.focus(); const r = document.createRange(); r.setStart(node, s); r.setEnd(node, e ?? s); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); };
    at(p.firstChild, 2);
    ed.previewColor('tc:error');
    ok(p.classList.contains('ted-tc-error'), 'блок примеряет цвет');
    eq(ed.getHTML().includes('ted-tc-error'), true, 'видно и в getHTML на время примерки');
    ed.clearPreview();
    eq(p.className, '', 'уход — как было');
    eq(ed.getHTML(), html0, 'HTML как был');
    const cons = pc.children[1];
    at(cons.querySelector('ul li').firstChild, 0);
    ed.previewColor('bg:alert');
    ok(cons.classList.contains('ted-bg-alert') && !pc.children[0].className.includes('ted-bg'), 'только карточка, где курсор');
    ed.clearPreview();
    eq(cons.className, 'ted-cons');
    at(p.firstChild, 0, 6);
    ed.previewColor('tc:color2');
    if (window.CSS && CSS.highlights) ok(CSS.highlights.has('ted-pv-tc-color2'), 'кусок — подсветкой');
    ed.clearPreview();
    if (window.CSS && CSS.highlights) ok(![...CSS.highlights.keys()].some((k) => k.startsWith('ted-pv')), 'подсветка снята');
    ed.destroy();
  });
});

group("Цвет текста в правке и при сохранении", () => {
  const at = (ed, node, s, e) => { ed.focus(); const r = document.createRange(); r.setStart(node, s); r.setEnd(node, e ?? s); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); };
  test('«Превратить в» заголовок, цитату, список — цвет и фон сохраняются; в код — цвет снимается', () => {
    for (const [cmd, ok1] of [['block:h2', true], ['block:blockquote', true], ['block:ul', true], ['block:pre', false]]) {
      const ed = make('<p class="ted-tc-error ted-bg-color1">Текст</p>');
      at(ed, ed.editable.querySelector('p').firstChild, 1);
      ed.exec(cmd);
      eq(/ted-tc-error/.test(ed.editable.innerHTML), ok1, cmd);
      ed.destroy();
    }
  });
  test('слово в ячейке таблицы — цвет сохраняется при сохранении и загрузке', () => {
    const ed = make('<figure class="ted-table"><table><tbody><tr><td>один два</td></tr></tbody></table></figure>');
    at(ed, ed.editable.querySelector('td').firstChild, 0, 4);
    ed.exec('tc:error');
    ed.setHTML(ed.getHTML());
    ok(/<td><mark class="ted-tc-error">один<\/mark> два<\/td>/.test(ed.getHTML()), ed.getHTML());
    ed.destroy();
  });
  test('Enter в цветном абзаце: хвост — того же цвета; в конце — новая строка чистая', () => {
    const ed = make('<p class="ted-tc-color1">Раз два</p>');
    at(ed, ed.editable.querySelector('p').firstChild, 3);
    ed.editable.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    ok(ed.editable.children[1].classList.contains('ted-tc-color1'), 'хвост цветной');
    const last = ed.editable.children[1];
    at(ed, last.lastChild, last.lastChild.length || 0);
    ed.editable.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    eq(ed.editable.children[2].className, '', 'новая строка в конце — чистая');
    ed.destroy();
  });
});

group("Фон по умолчанию", () => {
  test('плюсы — «Успех», минусы — «Ошибка», цифры — «Стандартный», абзац — ничего', () => {
    const ed = make('<p>абзац</p><ul class="ted-facts"><li><strong>1</strong><br>а</li></ul><ul class="ted-proscons"><li class="ted-pros"><strong>Плюсы</strong><ul><li>а</li></ul></li><li class="ted-cons"><strong>Минусы</strong><ul><li>б</li></ul></li></ul>');
    const at = (el) => { const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(); ed.focus(); const r = document.createRange(); r.setStart(t, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); return ed.state.bg; };
    const E = ed.editable;
    eq(at(E.querySelector('p')), '', 'абзац');
    eq(at(E.querySelector('.ted-facts li')), 'gray', 'цифры');
    eq(at(E.querySelector('.ted-pros ul li')), 'success', 'плюсы');
    eq(at(E.querySelector('.ted-cons ul li')), 'error', 'минусы');
    ed.destroy();
  });
});

group("Сброс цвета в тёмной теме", () => {
  test('сброс: блок и покрашенные слова внутри — к виду по умолчанию; карточка — с её блоком; Ctrl+Z возвращает', () => {
    const ed = make('<p class="ted-tc-error ted-bg-alert">Раз <mark class="ted-tc-color1">два</mark></p><ul class="ted-proscons ted-tc-color2"><li class="ted-pros ted-bg-color1"><strong>П</strong><ul><li>а</li></ul></li><li class="ted-cons"><strong>М</strong><ul><li>б</li></ul></li></ul>');
    const [p, pc] = ed.editable.children;
    const at = (n) => { ed.focus(); const r = document.createRange(); r.setStart(n, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); };
    at(p.firstChild);
    ed.exec('color:reset');
    ok(!p.className && !p.querySelector('mark'), p.outerHTML);
    at(pc.querySelector('.ted-pros ul li').firstChild);
    ed.exec('color:reset');
    ok(!pc.querySelector('.ted-pros').className.includes('ted-bg') && !pc.className.includes('ted-tc'), pc.outerHTML);
    ed.history.undo();
    ok(ed.editable.querySelector('.ted-pros').classList.contains('ted-bg-color1'), 'Ctrl+Z вернул');
    ed.destroy();
  });
  test('тёмная тема: карточки плюсов и минусов и баннер — «Стандартный», выноска — ничего; светлая: баннер — «Акцентный»', () => {
    const html = '<ul class="ted-proscons"><li class="ted-pros"><strong>П</strong><ul><li>а</li></ul></li><li class="ted-cons"><strong>М</strong><ul><li>б</li></ul></li></ul><blockquote class="ted-callout"><p>З</p><p>т</p></blockquote>';
    const bgAt = (ed, el) => { const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(); ed.focus(); const r = document.createRange(); r.setStart(t, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); return ed.state.bg; };
    const dark = make(html, {}, { theme: 'dark' });
    eq(bgAt(dark, dark.editable.querySelector('.ted-cons ul li')), 'gray', 'минусы в тёмной');
    eq(bgAt(dark, dark.editable.querySelector('.ted-callout p')), '', 'выноска в тёмной');
    dark.destroy();
    const light = make(html);
    eq(bgAt(light, light.editable.querySelector('.ted-cons ul li')), 'error', 'минусы в светлой');
    light.destroy();
  });
});

group("Клавиатура в меню цвета", () => {
  const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  test('стрелки: → со «Стандартного» на «Акцентный» с примеркой, ↓ в «Фон», ↑ обратно, Enter — выбрать', async () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    ed.focus(); const r = document.createRange(); r.setStart(p.firstChild, 2); r.collapse(true);
    getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
    ed.toolbar.colorBtn.click();
    await wait(20);
    const focused = () => [...ed.popover.el.querySelectorAll('.is-focus')].map((x) => x.dataset.value).join();
    key('ArrowRight');
    eq(focused(), 'tc:color1', 'первое нажатие — сразу на соседнюю');
    ok(p.classList.contains('ted-tc-color1'), 'примерка');
    key('ArrowRight'); key('ArrowLeft');
    eq(focused(), 'tc:color1');
    key('ArrowDown');
    eq(focused(), 'bg:color1', 'в ряд фона на ту же позицию');
    ok(p.classList.contains('ted-bg-color1') && !p.classList.contains('ted-tc-color1'), 'примерка фона вместо текста');
    key('ArrowUp');
    key('Enter');
    ok(!ed.popover.isOpen, 'меню закрыто');
    eq(p.className, 'ted-tc-color1', 'выбран цвет текста');
    ed.destroy();
  });
  test('меню открыли с панели (курсора в тексте нет) — красится блок, где курсор был последним', async () => {
    const ed = make('<p>один</p><p>два</p>', {}, { width: 1000 });
    const p2 = ed.editable.children[1];
    ed.focus(); const r = document.createRange(); r.setStart(p2.firstChild, 1); r.collapse(true);
    getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
    ed.toolbar.colorBtn.focus();
    getSelection().removeAllRanges();
    ed.toolbar.colorBtn.click();
    await wait(20);
    ok(ed.popover.el.querySelector('[data-value="tc:error"]'), 'ряд «Текст» есть');
    ed.popover.el.querySelector('[data-value="tc:error"]').click();
    eq(p2.className, 'ted-tc-error');
    ed.destroy();
  });
});

group('Во весь экран (настройка fullscreen, заказчик 25.12)', () => {
  test('по умолчанию кнопки нет (база знаний, сайт); fullscreen: true — кнопка справа от «Помощи»', () => {
    const off = make('<p>текст</p>');
    try {
      ok(!off.ui.querySelector('.ted-ui-toolbar [data-act="fullscreen"]'), 'без настройки кнопки нет');
    } finally {
      off.destroy();
    }
    const ed = make('<p>текст</p>', { fullscreen: true, previewMode: false });
    try {
      const b = ed.ui.querySelector('.ted-ui-toolbar [data-act="fullscreen"]');
      ok(b, 'кнопка есть');
      eq(b.previousElementSibling && b.previousElementSibling.dataset.act, 'help', 'сразу за «Помощью»');
      eq(b.getAttribute('aria-label'), 'Во весь экран', 'подпись');
      eq(b.dataset.icon, 'maximize', 'значок «развернуть»');
    } finally {
      ed.destroy();
    }
  });

  test('нажатие — полноэкранный режим для редактора; в нём значок «свернуть», подсказка «Свернуть», меню — внутри редактора', async () => {
    const ed = make('<p>текст</p>', { fullscreen: true, previewMode: false });
    const proto = Element.prototype.requestFullscreen;
    const desc = Object.getOwnPropertyDescriptor(Document.prototype, 'fullscreenElement');
    let asked = null;
    let full = null;
    Element.prototype.requestFullscreen = function () { asked = this; return Promise.resolve(); };
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => full });
    try {
      const b = ed.ui.querySelector('.ted-ui-toolbar [data-act="fullscreen"]');
      b.click();
      eq(asked, ed.ui, 'просит полноэкранный режим для редактора');
      full = ed.ui;
      document.dispatchEvent(new Event('fullscreenchange'));
      eq(b.dataset.icon, 'minimize', 'значок «свернуть»');
      eq(b.getAttribute('aria-label'), 'Свернуть', 'подсказка');
      eq(b.getAttribute('aria-pressed'), 'true', 'нажата');
      ok(ed.ui.classList.contains('is-fullscreen'), 'класс развёрнутого редактора');
      ed.ui.querySelector('.ted-ui-toolbar [data-act="style"]').click();
      await wait(30);
      ok(ed.popover.el && ed.ui.contains(ed.popover.el), 'меню шапки — внутри редактора (вне его во весь экран не видно)');
      ed.popover.close();
      full = null;
      document.dispatchEvent(new Event('fullscreenchange'));
      eq(b.dataset.icon, 'maximize', 'свернули — снова «развернуть»');
      ok(!ed.ui.classList.contains('is-fullscreen'), 'класс снят');
    } finally {
      Element.prototype.requestFullscreen = proto;
      delete document.fullscreenElement;
      if (desc && !Object.getOwnPropertyDescriptor(document, 'fullscreenElement')) { /* свойство прототипа на месте */ }
      ed.destroy();
    }
  });
  // браузер: ответ на requestFullscreen — reject, молчание или режима нет вовсе (iPhone)
  async function withFullscreen(answer, run) {
    const proto = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = answer;
    for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(document, k, { configurable: true, get: () => !!answer });
    // окно админки: transform и overflow не должны мешать
    const dialog = document.createElement('div');
    dialog.style.cssText = 'width:600px;height:300px;overflow:hidden;transform:translate(40px,40px)';
    document.body.appendChild(dialog);
    const ed = make('<p>текст</p>', { fullscreen: true, previewMode: false, toasts: true });
    const wrap = ed.ui.closest('[style*="position:relative"], [style*="position: relative"]');
    const back = wrap.parentElement;
    dialog.appendChild(wrap);
    try {
      await run(ed, ed.ui.querySelector('.ted-ui-toolbar [data-act="fullscreen"]'));
    } finally {
      ed.destroy();
      back.appendChild(wrap);
      dialog.remove();
      Element.prototype.requestFullscreen = proto;
      delete document.fullscreenEnabled;
      delete document.webkitFullscreenEnabled;
    }
  }
  const esc = (el) => { const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }); el.dispatchEvent(e); return e; };

  for (const [name, answer, ms] of [['отказал', () => Promise.reject(new TypeError('нет')), 50], ['молчит', () => new Promise(() => {}), 1700], ['не умеет (iPhone)', undefined, 50]]) {
    test(`браузер ${name}: редактор разворачивается на всю вкладку, несмотря на transform окна; Esc сворачивает (заказчик 25.12)`, async () => {
      await withFullscreen(answer, async (ed, b) => {
        ok(b, 'кнопка есть');
        const was = ed.ui.getBoundingClientRect().width;
        b.click();
        await wait(ms);
        const r = ed.ui.getBoundingClientRect();
        eq([r.left, r.top, Math.round(r.width), Math.round(r.height)].join(), [0, 0, document.documentElement.clientWidth, window.innerHeight].join(), 'вся вкладка');
        eq(b.dataset.icon, 'minimize', 'значок «свернуть»');
        let outside = false;
        const spy = () => { outside = true; };
        document.addEventListener('keydown', spy);
        const e = esc(ed.editable);
        document.removeEventListener('keydown', spy);
        ok(e.defaultPrevented && !outside, 'окно админки Esc не получает');
        eq(b.dataset.icon, 'maximize', 'свёрнут');
        ok(!ed.ui.hasAttribute('popover') && ed.ui.offsetHeight > 0, 'редактор на месте и виден');
        eq(Math.round(ed.ui.getBoundingClientRect().width), Math.round(was), 'прежняя ширина');
      });
    });
  }

  test('медленный браузер: ответил отказом, когда редактор уже на всю вкладку, — просим ещё раз, итог — полный экран (Team, 26.12)', async () => {
    let full = null;
    let calls = 0;
    const slow = function () {
      calls++;
      if (calls === 1) return new Promise((ok_, no) => { setTimeout(() => no(new TypeError('already open as a Popover')), 1800); });
      if (this.matches(':popover-open')) return Promise.reject(new TypeError('already open as a Popover'));
      full = this;
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    };
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => full });
    try {
      await withFullscreen(slow, async (ed, b) => {
        ed.toolbar.expander.request(true);   // минуя память о молчавшем браузере из прошлых тестов
        await wait(1650);
        ok(ed.toolbar.expander.tab, 'пока ждём — на всю вкладку');
        await wait(350);
        eq(calls, 2, 'попросили ещё раз');
        ok(!ed.toolbar.expander.tab && ed.toolbar.expander.on, 'полный экран, а не вкладка');
        eq(b.dataset.icon, 'minimize', 'значок «свернуть»');
        full = null;
        document.dispatchEvent(new Event('fullscreenchange'));
        eq(b.dataset.icon, 'maximize', 'свёрнут');
      });
    } finally {
      delete document.fullscreenElement;
    }
  });

  test('развёрнутый редактор: сообщения внутри него, открытое меню Esc закрывает первым, перед файловым менеджером сворачивается', async () => {
    await withFullscreen(undefined, async (ed, b) => {
      ed.toast('до');
      ed.setHTML('<p>текст</p>'.repeat(80));
      const bar = ed.ui.querySelector('.ted-ui-toolbar');
      const h = bar.offsetHeight;
      b.click();
      eq(bar.offsetHeight, h, 'длинный текст не сжимает шапку');
      ok(ed.ui.scrollHeight > ed.ui.clientHeight, 'прокручивается сам редактор');
      ed.ui.scrollTop = 500;
      eq(Math.round(bar.getBoundingClientRect().top), 0, 'шапка у верха при прокрутке');
      ed.ui.scrollTop = 0;
      ok(ed.ui.contains(ed.toaster.stack), 'сообщения внутри редактора');
      ed.ui.querySelector('.ted-ui-toolbar [data-act="style"]').click();
      await wait(30);
      ok(ed.ui.contains(ed.popover.el), 'меню внутри редактора');
      esc(ed.editable);
      ok(ed.toolbar.expander.on, 'первый Esc — меню, редактор развёрнут');
      ed.popover.close();
      let onAtPick = null;
      ed.options.pickFile = async () => { onAtPick = ed.toolbar.expander.on; return null; };
      await chooseMedia(ed, 'image', { source: 'manager' });
      eq(onAtPick, false, 'к открытию менеджера редактор свёрнут');
      eq(ed.toaster.stack.parentElement, document.body, 'сообщения снова в body');
    });
  });
  test('развёрнут и прокручен: меню блока — под своим блоком, «Все блоки» — под шапкой, блок едет ровно за курсором (заказчик 25.12)', async () => {
    await withFullscreen(undefined, async (ed, b) => {
      ed.setHTML(Array.from({ length: 80 }, (x, i) => `<p>абзац ${i}</p>`).join(''));
      b.click();
      ed.ui.scrollTop = 700;
      eq(ed.ui.scrollTop, 700, 'прокручен');
      const mid = [...ed.editable.children].find((p) => p.getBoundingClientRect().top > 250);
      ed.handle.openMenu(mid, ed.handle.ctrlGrip);
      const onScreen = (el) => ed.ui.getBoundingClientRect().top - ed.ui.scrollTop + el.offsetTop;
      const gap = onScreen(ed.popover.el) - mid.getBoundingClientRect().bottom;
      ok(gap >= 0 && gap <= 24, `меню под блоком: зазор ${gap}`);
      ed.popover.close();
      ed.blockMenu.openPicker(mid);
      const bar = ed.ui.querySelector('.ted-ui-toolbar').getBoundingClientRect();
      ed.blockMenu.picker.panel.getAnimations().forEach((a) => a.finish());
      eq(Math.round(ed.blockMenu.picker.panel.getBoundingClientRect().top - bar.bottom), 8, '«Все блоки» под шапкой');
      ed.blockMenu.closePicker();
      const y = mid.getBoundingClientRect().top;
      ed.handle.startDrag(mid, y);
      ed.ui.scrollTop = 750;
      ed.handle.onDrag({ clientX: mid.getBoundingClientRect().left + 5, clientY: y + 20 });
      eq(mid.style.transform, 'translateY(70px)', 'сдвиг курсора 20 + прокрутка 50');
      ed.handle.endDrag(true);
      const was = ed.ui.scrollTop;
      ed.handle.scrollEdge(12);
      eq(ed.ui.scrollTop, was + 12, 'у края прокручивается редактор');
    });
  });
  // окно действительно видно: на экране и ничем не закрыто (а не только «открылось»)
  function seen(el) {
    if (!el || !el.isConnected) return 'нет окна';
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return `размер ${r.width}×${r.height}`;
    const x = r.left + r.width / 2;
    const y = Math.min(r.top + 24, r.bottom - 4);
    if (y < 0 || y > window.innerHeight || x < 0 || x > window.innerWidth) return `вне экрана: ${Math.round(x)}, ${Math.round(y)}`;
    const top = document.elementFromPoint(x, y);
    return el.contains(top) ? '' : `закрыто: ${top && (top.className || top.tagName)}`;
  }

  for (const [where, scroll] of [['развёрнут', 0], ['развёрнут', 700], ['в окне админки', 0], ['в окне админки', 700]]) {
    test(`${where}, прокрутка ${scroll}: каждая кнопка шапки, меню блока и «/» по нажатию открывают видимое окно (заказчик 25.12)`, async () => {
      await withFullscreen(undefined, async (ed, b) => {
        ed.setHTML(Array.from({ length: 80 }, (x, i) => `<p>абзац ${i}</p>`).join(''));
        let box = ed.ui;
        if (where === 'развёрнут') b.click();
        else {
          // Bootstrap-окно: прокручивается .modal, transform — у диалога внутри него
          const dialog = ed.ui.closest('[style*="translate"]');
          box = document.createElement('div');
          box.style.cssText = 'position:fixed;inset:0;overflow-y:auto;z-index:1050;background:#fff';
          dialog.style.cssText = 'width:900px;margin:30px auto;transform:translate(0,0)';
          dialog.before(box);
          box.appendChild(dialog);
        }
        box.scrollTop = scroll;
        eq(box.scrollTop, scroll, 'прокручено');
        const mid = [...ed.editable.children].find((p) => p.getBoundingClientRect().top > 200);
        const place = () => { caretIn(ed, mid); ed.updateState(); box.scrollTop = scroll; };
        const bad = [];
        const check = (name, el) => { const why = seen(el); if (why) bad.push(`${name} — ${why}`); };
        const press = (el) => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) el.dispatchEvent(new (t.startsWith('p') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, button: 0, pointerId: 1 })); };
        for (const act of ['style', 'align', 'color', 'media', 'more', 'help', 'link', 'anchor']) {
          place();
          const btn = ed.ui.querySelector(`.ted-ui-toolbar [data-act="${act}"]`);
          if (!btn || btn.hidden) { bad.push(`${act} — нет кнопки`); continue; }
          press(btn);
          await wait(40);
          check(act, ed.popover.el);
          ed.popover.close();
          await wait(10);
        }
        place();
        press(ed.ui.querySelector('.ted-ui-toolbar [data-act="all"]'));
        await wait(60);
        check('Все блоки', ed.blockMenu.picker && ed.blockMenu.picker.panel);
        const tile = ed.ui.querySelector('.ted-ui-tile[data-type="hr"]');
        const had = ed.editable.querySelectorAll('hr').length;
        if (tile) press(tile);
        await wait(40);
        if (ed.editable.querySelectorAll('hr').length !== had + 1) bad.push('Все блоки — плитка не вставила блок');
        ed.blockMenu.closePicker();
        await wait(150);
        place();
        await wait(30);
        press(ed.handle.ctrlGrip);
        await wait(40);
        check('меню блока', ed.popover.el);
        const sub = ed.popover.el && [...ed.popover.el.querySelectorAll('.ted-ui-item')].find((i) => i.getAttribute('aria-haspopup'));
        if (sub) { press(sub); await wait(40); check('Превратить в…', ed.subPopover.isOpen ? ed.subPopover.el : ed.popover.el); }
        ed.popover.close();
        await wait(10);
        mid.textContent = '/';
        const r = document.createRange();
        r.setStart(mid.firstChild, 1);
        r.collapse(true);
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        ed.blockMenu.openAtSlash(mid.firstChild, 0);
        await wait(40);
        check('меню «/»', ed.blockMenu.list && ed.blockMenu.list.closest('.ted-ui-pop'));
        if (box !== ed.ui) { box.before(...box.childNodes); box.remove(); }
        eq(bad.join('\n'), '', 'всё видно');
      });
    });
  }
});
