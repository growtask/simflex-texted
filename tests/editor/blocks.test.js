import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';
import { Toaster } from '../../resources/js/ui/widgets.js';
import { productFilesOf } from '../../blocks/product/product.js';

group("Вставка, изменение и история блоков", () => {
  const at = (ed, node, offset = 0) => {
    ed.focus();
    const r = document.createRange();
    r.setStart(node, offset);
    r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    ed.updateState();
  };
  const key = (ed, k, extra = {}) => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
    ed.editable.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const TOC = '<nav class="ted-toc"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">Содержание</p><ul class="ted-toc__list"><li><a href="#a">Глава</a></li></ul></div></nav><p>после</p>';

  test('содержание: Enter в заголовке — окно новой главы под блоком', async () => {
    const ed = make(TOC, {}, { width: 1000 });
    const title = ed.editable.querySelector('.ted-toc__title');
    at(ed, title.firstChild, 3);
    ok(key(ed, 'Enter'), 'Enter обработан');
    await wait(10);
    ok(ed.popover.isOpen, 'окно открыто');
    eq(ed.popover.el.querySelector('.ted-ui-form__title').textContent, 'Глава содержания');
    const toc = ed.editable.querySelector('.ted-toc');
    ok(ed.popover.el.getBoundingClientRect().top >= toc.getBoundingClientRect().bottom, 'окно под блоком');
    ed.popover.close();
    ed.destroy();
  });
  test('содержание: стрелка вправо в конце заголовка — в следующий блок (не в список глав)', () => {
    const ed = make(TOC, {}, { width: 1000 });
    const title = ed.editable.querySelector('.ted-toc__title');
    at(ed, title.firstChild, title.firstChild.length);
    ok(key(ed, 'ArrowRight'), 'обработана');
    const after = ed.editable.querySelector(':scope > p');
    ok(after.contains(getSelection().anchorNode) || getSelection().anchorNode === after, 'курсор в абзаце после блока');
    ed.destroy();
  });
  test('содержание: «Скрыть» сворачивает список в редакторе, «Показать» — разворачивает; признак не сохраняется', () => {
    const ed = make(TOC, {}, { width: 1000 });
    ed.updateState();
    const toggle = ed.editable.querySelector('.ted-toc__toggle');
    toggle.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    const list = ed.editable.querySelector('.ted-toc__list');
    ok(document.getAnimations().some((x) => x.transitionProperty === 'height' || x.transitionProperty === 'opacity'), 'сворачивается плавно');
    document.getAnimations().forEach((x) => x.finish());
    eq(Math.round(list.getBoundingClientRect().height) + ' ' + getComputedStyle(list).visibility, '0 hidden', 'свёрнуто');
    eq(toggle.textContent, 'Показать');
    ok(!/collapsed/.test(ed.getInnerHTML()), 'в HTML нет признака');
    toggle.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    document.getAnimations().forEach((x) => x.finish());
    ok(list.getBoundingClientRect().height > 0 && getComputedStyle(list).visibility === 'visible', 'развёрнуто');
    ed.destroy();
  });
  test('содержание: пока главу тащат, её кнопки ⠿ 🗑 и «Добавить главу» на месте', () => {
    const ed = make(TOC.replace('<li><a href="#a">Глава</a></li>', '<li><a href="#a">Один</a></li><li><a href="#b">Два</a></li>'), {}, { width: 1000 });
    const li = ed.editable.querySelector('.ted-toc__list > li');
    li.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    ed.handle.startDrag(li, li.getBoundingClientRect().top + 2, [...li.parentNode.children]);
    ed.updateState();
    ok(ed.handle.itemControls.classList.contains('is-visible'), 'кнопки главы видны');
    ok(ed.toc.addBtn.classList.contains('is-visible'), '«Добавить главу» видна');
    ed.handle.endDrag(true);
    ed.destroy();
  });
  test('вкладки и выноска: в названии вкладки и заголовке выноски «Жирного» нет, Ctrl+B не действует', () => {
    const ed = make('<blockquote class="ted-callout"><p><strong>Заголовок</strong></p><p>Текст</p></blockquote><p>x</p>', {}, { width: 1000 });
    const title = ed.editable.querySelector('blockquote > p strong');
    at(ed, title.firstChild, 2);
    ok(ed.toolbar.marks.bold.hidden, 'кнопки нет');
    const before = ed.getInnerHTML();
    ed.exec('bold');
    eq(ed.getInnerHTML(), before, 'заголовок не изменился');
    at(ed, ed.editable.querySelectorAll('blockquote > p')[1].firstChild, 2);
    ok(!ed.toolbar.marks.bold.hidden, 'в тексте выноски «Жирный» есть');
    ed.destroy();
  });
  test('кнопка: текст из окна сразу виден на кнопке; «Отмена» возвращает как было', async () => {
    const ed = make('<div class="ted-button"><a class="ted-button__btn" href="/a">Подробнее</a></div><p>x</p>', {}, { width: 1000 });
    const a = ed.editable.querySelector('.ted-button > a');
    a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await wait(10);
    const input = ed.popover.el.querySelector('input[aria-label="Текст кнопки"]');
    input.value = 'Купить';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    eq(ed.editable.querySelector('.ted-button > a').textContent, 'Купить', 'сразу на кнопке');
    const banner = [...ed.popover.el.querySelectorAll('.ted-ui-toggle')].find((x) => /Баннер/.test(x.textContent)).querySelector('input');
    banner.checked = true;
    banner.dispatchEvent(new Event('change', { bubbles: true }));
    ok(ed.editable.querySelector('.ted-button--banner .ted-button__title'), 'баннер виден сразу');
    ed.popover.el.querySelector('.ted-ui-action--gray').click();
    await wait(10);
    ok(!ed.editable.querySelector('.ted-button--banner'), 'отмена убрала баннер');
    eq(ed.editable.querySelector('.ted-button > a').textContent, 'Подробнее', 'отмена вернула текст');
    ed.destroy();
  });
  test('баннер: Enter в тексте — новый абзац под блоком (выход из блока)', () => {
    const ed = make('<div class="ted-button ted-button--banner"><div class="ted-button__text"><p class="ted-button__title">Заг</p><p class="ted-button__desc">Текст</p></div><a class="ted-button__btn" href="/a">Купить</a></div>', {}, { width: 1000 });
    const desc = ed.editable.querySelector('.ted-button__desc');
    at(ed, desc.firstChild, 5);
    ok(key(ed, 'Enter'), 'Enter обработан');
    const next = ed.editable.querySelector('.ted-button').nextElementSibling;
    ok(next && next.tagName === 'P' && (next.contains(getSelection().anchorNode) || getSelection().anchorNode === next), 'курсор в абзаце под баннером');
    ed.destroy();
  });
  test('товар: загруженная картинка — в учёте файлов (не удаляется при сохранении)', () => {
    const urls = productFilesOf('<div class="ted-product"><img class="ted-product__img" src="/uf/images/x.webp" alt=""></div>', '/uf');
    ok(urls.has('/uf/images/x.webp'));
  });
  test('галерея: перестановка не пересоздаёт картинки (без мигания)', async () => {
    const ed = make('<p></p>', { mediaSource: 'manager', pickFile: () => [{ url: '/uf/images/a.webp', alt: 'A' }, { url: '/uf/images/b.webp', alt: 'B' }, { url: '/uf/images/c.webp', alt: 'C' }] });
    const block = ed.media.create('gallery', ed.lastBlock());
    block.querySelector('.ted-ui-media__drop').click();
    await wait(30);
    const imgs = [...block.querySelectorAll('.ted-media--gallery > figure > img')];
    ed.media.reorder(block, 0, 2);
    const after = [...block.querySelectorAll('.ted-media--gallery > figure > img')];
    eq(after.map((i) => i.getAttribute('alt')).join(), 'B,C,A', 'порядок');
    ok(after.every((i) => imgs.includes(i)), 'те же элементы картинок');
    ed.destroy();
  });
  test('вставка блока командой (горячей клавишей): курсор в блоке, как из меню; шаги и чек-лист тоже вставляются', () => {
    for (const [type, sel] of [['callout', 'blockquote.ted-callout'], ['steps', 'ol.ted-steps'], ['checklist', 'ul.ted-checklist']]) {
      const ed = make('<p>до</p>', {}, { width: 1000 });
      at(ed, ed.editable.querySelector('p').firstChild, 2);
      ed.insertBlock(type);
      const el = ed.editable.querySelector(sel);
      ok(el, type + ' вставлен');
      ok(el && el.contains(getSelection().anchorNode), type + ': курсор в блоке');
      ed.destroy();
    }
  });
  test('уведомления складываются колодой: новое спереди, старое за ним меньше', () => {
    const tt = new Toaster();
    const a = tt.show('Первое', { timeout: 5000 });
    const b = tt.show('Второе', { timeout: 5000 });
    eq(b.style.getPropertyValue('--toast-scale'), '1', 'новое — полный размер');
    eq(a.style.getPropertyValue('--toast-scale'), '0.95', 'старое меньше');
    ok(a.hasAttribute('data-back') && !b.hasAttribute('data-back'));
    tt.layout(true);
    ok(parseFloat(a.style.getPropertyValue('--toast-y')) < -8, 'при наведении — списком');
    tt.destroy();
  });
  test('история: служебные поля блоков (подпись, адрес) не попадают в снимки — отмена не делает лишнего шага', () => {
    const ed = make('<p>x</p>', {}, { width: 1000 });
    const f = document.createElement('input');
    f.setAttribute('data-tedui-m', '');
    ed.editable.querySelector('p').appendChild(f);
    ok(!/data-tedui-m|<input/.test(ed.history.snapshot().html), 'поля нет в снимке');
    ed.destroy();
  });
  test('открытие редактора: блоки появляются по очереди (класс на время появления)', () => {
    const ed = make('<p>a</p><p>b</p>', { appear: true });
    ok(ed.ui.classList.contains('is-appearing'), 'появление включено');
    const d1 = getComputedStyle(ed.editable.children[1]).animationDelay;
    eq(d1, '0.09s', 'второй блок с задержкой 90 мс');
    ok(!ed.getInnerHTML().includes('data-tedui-appear'), 'метки появления нет в сохранённом HTML');
    // 29.11: очередь — меткой data-tedui-appear, без правил :nth-child у блоков статьи (иначе вставка блока пересчитывала
    // стили всей статьи: Enter и Ctrl+Z на 1000 блоках ~170 мс)
    const bad = [];
    const walk = (list) => { for (const r of list) { if (r.selectorText && /ted-ui-editable\s*>\s*:nth-/.test(r.selectorText)) bad.push(r.selectorText); else if (r.cssRules) walk(r.cssRules); } };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) { /* чужой файл стилей */ } }
    eq(bad.join(', '), '', 'правил :nth-child у блоков статьи нет');
    ed.destroy();
  });
  test('окно у блока идёт за ним, когда выше меняется высота (раскрылся аккордеон)', async () => {
    const ed = make('<p>верх</p><nav class="ted-toc"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">С</p><ul class="ted-toc__list"><li><a href="#a">Глава</a></li></ul></div></nav><p>низ</p>', {}, { width: 1000 });
    const li = ed.editable.querySelector('.ted-toc__list > li');
    li.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await wait(30);
    const top0 = ed.popover.el.getBoundingClientRect().top;
    const big = document.createElement('p'); big.style.height = '900px';   // выше min-height редактора — поле правки меняет высоту big.textContent = 'x';
    ed.editable.querySelector('p').after(big);
    ed.handle.onLayout();   // в браузере это делает ResizeObserver поля правки (в тестах без отрисовки он не срабатывает)
    await wait(20);
    ok(ed.popover.el.getBoundingClientRect().top - top0 > 150, 'окно сдвинулось вместе с главой');
    ed.popover.close();
    ed.destroy();
  });
});

group("Ограничения вставки и оформление блоков", () => {
  test('в колонку не вставляются слишком широкие блоки (товар, таблица): нет в меню «/» и не переносятся', () => {
    const ed = make('<div class="ted-columns ted-columns--2"><div class="ted-columns__col"><p>a</p></div><div class="ted-columns__col"><p>b</p></div></div><p>x</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('.ted-columns__col p');
    ed.blockMenu.target = p;
    ed.blockMenu.mode = 'slash';
    const types = ed.blockMenu.groups().flatMap((g) => g.items.map((i) => i.type));
    ok(!types.includes('product') && !types.includes('table'), 'нет товара и таблицы: ' + types.join(','));
    ok(types.includes('image') && types.includes('p'), 'обычные блоки есть');
    ed.blockMenu.target = ed.editable.lastElementChild;
    ok(ed.blockMenu.groups().flatMap((g) => g.items.map((i) => i.type)).includes('product'), 'в статье товар есть');
    ed.blockMenu.mode = null;
    ed.destroy();
  });
  test('встраивание: у поста соцсети в аватаре буквы имени, у статьи сайта — буквы сайта', async () => {
    const { embedHTML } = await import('../../blocks/embed/embed.js');
    const base = { button: 'Открыть', text: '', image: '', views: '', likes: '', compact: true, avatar: '' };
    ok(embedHTML({ ...base, url: 'https://t.me/durov/1', title: 'Pavel Durov', sub: 'Telegram' }).includes('>PD<'), 'Telegram → PD');
    ok(embedHTML({ ...base, url: 'https://habr.com/ru/articles/1/', title: 'Длинный заголовок статьи', sub: 'Хабр' }).includes('>ХА<'), 'Хабр → ХА');
  });
  test('типограф: минус только перед числом', async () => {
    const { typografText } = await import('../../resources/js/core/typo.js');
    const t = (s) => typografText(s, 'ru', { depth: 0 }, 'P', {});
    ok(t('Мороз -5 градусов').includes('−5'), t('Мороз -5 градусов'));
    ok(t('(-3)').includes('(−3)') && t('x = -2').includes('−2'), t('x = -2'));
    ok(!t('В-1 и 2026-11-22').includes('−'), t('В-1 и 2026-11-22'));
  });
});

group('Курсор в первом поле нового блока (заказчик 30.11)', () => {
  // Блок с несколькими полями (шаги, чек-лист, выноска, аккордеон…) вставлен любым путём — курсор в первом поле с заглушкой,
  // а не в последнем: «Стиль текста» (block:тип) на пустом абзаце и меню «/» / «Все блоки» / «+» (insertBlock — общий путь).
  const caretIn = (ed) => { const s = getSelection(); return s.rangeCount ? s.getRangeAt(0).startContainer : null; };
  // первое место для ввода в блоке: первый <br> или непустой текст вне нередактируемых частей (у шагов — заголовок)
  const firstSpot = (block) => {
    const w = document.createTreeWalker(block, NodeFilter.SHOW_ALL);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 1 && n.closest('[contenteditable="false"]')) continue;
      if (n.nodeType === 1 && n.tagName === 'BR') return n.parentElement;
      if (n.nodeType === 3 && n.data.replace(/\u200B/g, '').trim() && !n.parentElement.closest('[contenteditable="false"]')) return n.parentElement;
    }
    return null;
  };
  const check = (ed, how, type, bad) => {
    const n = caretIn(ed);
    if (n === ed.editable) { bad.push(`${how} ${type}: курсор между блоками, а не в поле блока`); return; }   // браузер покажет его в последнем поле
    const top = n && [...ed.editable.children].find((b) => b.contains(n));
    if (!top) return;
    const first = firstSpot(top);
    if (!first) return;
    const el = n.nodeType === 1 ? n : n.parentElement;
    if (!(first === el || first.contains(el) || el.contains(first) && el !== top)) bad.push(`${how} ${type}: курсор в <${el.tagName.toLowerCase()}>, а первое поле — <${first.tagName.toLowerCase()}>`);
  };
  test('«Стиль текста», «/», «Все блоки», «+»: курсор в первом поле (шаги — в заголовке шага)', async () => {
    const { registeredBlocks } = await import('../../resources/js/core/registry.js');
    const { styleTypes } = await import('../../resources/js/core/blocks.js');
    const bad = [];
    for (const t of styleTypes().map((x) => x.type)) {
      const ed = make('<p><br></p>', {}, { width: 1000 });
      try {
        const p = ed.editable.querySelector('p'); ed.focus();
        const r = document.createRange(); r.setStart(p, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
        ed.exec('block:' + t);
        await wait(20);
        check(ed, '«Стиль текста» →', t, bad);
      } finally { ed.popover.close(); ed.destroy(); }
    }
    for (const d of registeredBlocks().filter((x) => x.create || x.text)) {
      const ed = make('<p><br></p>', {}, { width: 1000 });
      try {
        const p = ed.editable.querySelector('p'); ed.focus();
        const r = document.createRange(); r.setStart(p, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
        ed.insertBlock(d.type);
        await wait(30);
        if (ed.popover.isOpen && ed.popover.el.querySelector('input')) continue;   // блок с окном настроек (медиа, встраивание) — фокус в окне
        check(ed, 'вставка (/, «Все блоки», +)', d.type, bad);
      } finally { ed.popover.close(); ed.destroy(); }
    }
    eq(bad.join('\n'), '');
  });
});
