import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

group("Заглушки на новой строке", () => {
  const at = (ed, node, offset) => {
    ed.focus();
    const r = document.createRange();
    r.setStart(node, offset);
    r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    ed.updatePlaceholders();
  };
  test('аккордеон: новый пустой абзац ответа — заглушка абзаца с «/»', () => {
    const ed = make('<div class="ted-accordion"><div class="ted-accordion__item"><div class="ted-accordion__q">В</div><div class="ted-accordion__body"><p>Ответ</p></div></div></div><p>x</p>');
    const p = document.createElement('p'); p.appendChild(document.createElement('br'));
    ed.editable.querySelector('.ted-accordion__body').appendChild(p);
    at(ed, p, 0);
    ok((p.getAttribute('data-tedui-ph') || '').includes('/'), 'заглушка: ' + p.getAttribute('data-tedui-ph'));
    ed.destroy();
  });
  test('выноска: новый пустой абзац — «Текст выноски»', () => {
    const ed = make('<blockquote class="ted-callout"><p><strong>З</strong></p><p>Текст</p></blockquote><p>x</p>');
    const p = document.createElement('p'); p.appendChild(document.createElement('br'));
    ed.editable.querySelector('blockquote').appendChild(p);
    at(ed, p, 0);
    eq(p.getAttribute('data-tedui-ph'), 'Текст выноски');
    ed.destroy();
  });
  test('цветной фон: пустая строка после переноса — «Текст на цветном фоне» в начале строки', () => {
    const ed = make('<p class="ted-bg-color1">Фон</p><p>x</p>');
    const p = ed.editable.querySelector('p.ted-bg-color1');
    p.append(document.createElement('br'), document.createElement('br'));
    at(ed, p, 2);
    eq(p.getAttribute('data-tedui-phline'), 'Текст на цветном фоне');
    ok(parseFloat(ed.editable.style.getPropertyValue('--ted-ph-y')) > 10, 'на второй строке');
    at(ed, p.firstChild, 1);
    ok(!p.hasAttribute('data-tedui-phline'), 'в строке с текстом заглушки нет');
    ed.destroy();
  });
  test('код: пустая новая строка — «Код»', () => {
    const ed = make('<pre data-lang="js" data-nums="1"><code>a</code></pre><p>x</p>');
    const code = ed.editable.querySelector('pre > code');
    code.textContent = 'let a;\n\nb';
    at(ed, code.firstChild, 7);
    eq(code.getAttribute('data-tedui-phline'), 'Код');
    ok(!ed.getHTML().includes('phline'), 'в сохранённом HTML заглушки нет');
    ed.destroy();
  });
});

group("Клавиши при правке блоков", () => {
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
  test('товар: «Стиль текста» не превращает карточку в заголовок; кнопки стиля у товара нет', () => {
    const ed = make('<div class="ted-product"><img class="ted-product__img" src="/uf/images/x.webp" alt=""><div class="ted-product__info"><p class="ted-product__name">Коврик</p><p class="ted-product__price"><span class="ted-product__now">990 ₽</span></p></div><a class="ted-product__btn" href="https://a.example/" target="_blank" rel="noopener">Перейти</a></div><p>x</p>', {}, { width: 1000 });
    ed.updateState();
    ed.editable.querySelector('.ted-ui-prodfield').focus();
    ed.updateState();
    ok(ed.toolbar.styleBtn.hidden, 'кнопки «Стиль текста» нет');
    ed.exec('block:h2');
    ok(ed.editable.querySelector('.ted-product') && !/<h2/.test(ed.getInnerHTML()), ed.getInnerHTML());
    ed.destroy();
  });
  test('код: Tab ставит табуляцию в месте курсора («a», Tab, «b» → «a⇥b»)', () => {
    const ed = make('<pre><code>a</code></pre><p>x</p>', {}, { width: 1000 });
    const code = ed.editable.querySelector('code');
    const t = [...code.childNodes].find((n) => n.nodeType === 3 && n.textContent.includes('a'));
    at(ed, t, t.textContent.indexOf('a') + 1);
    ok(key(ed, 'Tab'), 'Tab обработан');
    document.execCommand('insertText', false, 'b');
    eq(ed.editable.querySelector('code').textContent, 'a\tb');
    ed.destroy();
  });
  test('код: номера строк обновляются сразу по Enter', () => {
    const ed = make('<pre><code>if (a) {\n}</code></pre><p>x</p>', {}, { width: 1000 });
    const code = ed.editable.querySelector('code');
    at(ed, code.firstChild, 8);
    key(ed, 'Enter');
    key(ed, 'Enter');
    const pre = ed.editable.querySelector('pre');
    eq(pre.getAttribute('data-nums').split('\n').length, pre.textContent.split('\n').length, 'номеров столько же, сколько строк');
    ed.destroy();
  });
  test('Backspace под блоком без текста выделяет его, а не удаляет; пустая строка убирается; второй Backspace — удаление', () => {
    const ed = make('<p>до</p><hr><p><br></p>', {}, { width: 1000 });
    at(ed, ed.editable.lastElementChild, 0);
    ok(key(ed, 'Backspace'), 'обработан');
    ok(ed.editable.querySelector('hr'), 'линия на месте');
    eq(ed.editable.children.length, 2, 'пустая строка убрана');
    const r = getSelection().getRangeAt(0);
    eq(ed.editable.childNodes[r.startOffset], ed.editable.querySelector('hr'), 'линия выделена');
    key(ed, 'Backspace');
    ok(!ed.editable.querySelector('hr'), 'второй Backspace удалил');
    ed.destroy();
  });
  test('Backspace в начале текста под блоком без текста выделяет его, текст не трогает', () => {
    const ed = make('<hr><p>текст</p>', {}, { width: 1000 });
    at(ed, ed.editable.querySelector('p').firstChild, 0);
    key(ed, 'Backspace');
    ok(ed.editable.querySelector('hr') && ed.editable.querySelector('p').textContent === 'текст');
    ed.destroy();
  });
  test('новая кнопка: введённое в окне и Esc — текст остаётся, курсор в редакторе', async () => {
    const ed = make('<p>до</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    at(ed, p.firstChild, 2);
    Object.assign(ed.blockMenu, { mode: 'insert', target: p, slash: null });
    ed.blockMenu.choose(ed.blockMenu.groups().flatMap((g) => g.items).find((i) => i.type === 'button'));
    await wait(20);
    const inp = ed.popover.el.querySelector('input[aria-label="Текст кнопки"]');
    inp.value = 'Купить';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await wait(20);
    eq(ed.editable.querySelector('.ted-button a').textContent, 'Купить', 'текст остался');
    eq(document.activeElement, ed.editable, 'курсор в редакторе');
    ed.destroy();
  });
  test('Esc в «Добавить блок» — курсор обратно туда, где был', async () => {
    const ed = make('<p>Первый абзац</p><p>второй</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    at(ed, p.firstChild, 5);
    ed.blockMenu.openPicker(p);
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await wait(20);
    const s = getSelection();
    ok(document.activeElement === ed.editable && s.anchorNode === p.firstChild && s.anchorOffset === 5, 'курсор на месте');
    ed.destroy();
  });
  const TABS = '<div class="ted-tabs"><div class="ted-tabs__panel"><p class="ted-tabs__title">Один</p><div class="ted-tabs__body"><p>т1</p></div></div><div class="ted-tabs__panel"><p class="ted-tabs__title">Два</p><div class="ted-tabs__body"><p>т2</p></div></div></div><p>x</p>';
  test('вкладки: после загрузки статьи в открытый редактор первая вкладка выбрана', () => {
    const ed = make('<p>a</p>', {}, { width: 1000 });
    ed.setHTML(TABS);
    eq([...ed.editable.querySelectorAll('.ted-tabs__title[data-tedui-active]')].map((e) => e.textContent).join(), 'Один');
    ok(ed.editable.querySelector('.ted-tabs__body[data-tedui-active]').getBoundingClientRect().height > 0, 'содержимое видно');
    ed.destroy();
  });
  test('вкладки: Tab в названии — к следующей вкладке, Shift+Tab — к предыдущей', () => {
    const ed = make(TABS, {}, { width: 1000 });
    const titles = () => [...ed.editable.querySelectorAll('.ted-tabs__title')];
    at(ed, titles()[0].firstChild, 2);
    ok(key(ed, 'Tab'));
    ok(titles()[1].contains(getSelection().anchorNode) && titles()[1].hasAttribute('data-tedui-active'), 'во второй');
    key(ed, 'Tab', { shiftKey: true });
    ok(titles()[0].contains(getSelection().anchorNode), 'обратно в первой');
    ed.destroy();
  });
  test('ключевые цифры: Enter в пустой последней плитке — выход в абзац под блоком (и при двух плитках)', () => {
    const ed = make('<ul class="ted-facts"><li><strong>10</strong><br>лет</li><li><strong>5</strong><br>x</li></ul><p>после</p>', {}, { width: 1000 });
    const li = ed.editable.querySelectorAll('.ted-facts > li')[1];
    const s = li.querySelector('strong');
    s.replaceChildren(document.createElement('br'));
    li.lastChild.textContent = '';
    at(ed, s, 0);
    key(ed, 'Enter');
    key(ed, 'Enter');
    const a = getSelection().anchorNode;
    const el = a.nodeType === 1 ? a : a.parentElement;
    ok(!el.closest('.ted-facts') && el.closest('p'), 'курсор в абзаце под блоком');
    ed.destroy();
  });
});

group("Команды при правке статьи", () => {
  test('«Стиль текста» без курсора в тексте: стиль получает новый блок в конце, первый блок не меняется', () => {
    const ed = make('<p>первый</p><p>второй</p>', {}, { width: 1000 });
    try {
      getSelection().removeAllRanges();
      ed.saved = null;
      ed.toolbar.openStyleMenu();
      ed.toolbar.pop.el.querySelector('[data-value="h3"]').click();
      eq(ed.editable.firstElementChild.tagName, 'P', 'первый блок не тронут');
      eq(ed.editable.lastElementChild.tagName, 'H3', 'в конце — новый заголовок');
      eq(ed.editable.children.length, 3);
    } finally {
      ed.destroy();
    }
  });

  test('в заголовке h2–h6 кнопки «Жирный» нет, Ctrl+B ничего не меняет', () => {
    const ed = make('<h3>Заголовок</h3><p>текст</p>', {}, { width: 1000 });
    try {
      ed.focus();
      const r = document.createRange(); r.setStart(ed.editable.firstElementChild.firstChild, 0); r.setEnd(ed.editable.firstElementChild.firstChild, 4);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      ed.updateState();
      ed.toolbar.update(ed.state);
      ok(ed.toolbar.marks.bold.hidden, 'кнопки нет');
      ed.exec('bold');
      ok(!ed.editable.querySelector('h3 b, h3 strong'), 'жирный не добавлен');
    } finally {
      ed.destroy();
    }
  });

  test('«+» под статьёй виден и под пустыми вкладками / аккордеоном, скрыт под пустым абзацем', () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    try {
      ed.editable.insertAdjacentHTML('beforeend', '<p><br></p>');
      ed.updatePlaceholders();
      ok(ed.addBlock.classList.contains('is-hidden'), 'под пустым абзацем скрыт');
      ed.editable.lastElementChild.remove();
      ed.editable.insertAdjacentHTML('beforeend', '<div class="ted-tabs"><div class="ted-tabs__panel"><p class="ted-tabs__title"></p><div class="ted-tabs__body"><p></p></div></div></div>');
      ed.afterChange({ immediate: true });
      ed.updatePlaceholders();
      ok(!ed.addBlock.classList.contains('is-hidden'), 'под пустыми вкладками виден');
    } finally {
      ed.destroy();
    }
  });

  test('✨ при курсоре без выделения проверяет всю статью, а не блок с курсором', async () => {
    const ed = make('<p>первый</p><p>Пример - текст</p>', {}, { width: 1000 });
    try {
      ed.focus();
      const r = document.createRange(); r.setStart(ed.editable.firstElementChild.firstChild, 2); r.collapse(true);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      ed.formatText();
      await wait(30);
      ok(ed.editable.children[1].textContent.includes('—'), 'тире во втором блоке исправлено');
      ed.popover.close();
    } finally {
      ed.destroy();
    }
  });

  test('setHTML(html, { undoable: true }) — замену отменяет Ctrl+Z (сброс демо на сайте)', () => {
    const ed = make('<p>моя правка</p>', {}, { width: 1000 });
    try {
      ed.history.commit();
      ed.setHTML('<p>исходный текст</p>', { undoable: true });
      eq(ed.editable.textContent, 'исходный текст');
      ed.history.undo();
      eq(ed.editable.textContent, 'моя правка', 'отмена вернула правку');
    } finally {
      ed.destroy();
    }
  });
});

group("Выделение после отмены", () => {
  test('над абзацем «Содержание» (кнопка «Скрыть»): курсив → Ctrl+Z — выделено то же слово', () => {
    const ed = make('<nav class="ted-toc"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">Содержание</p><ul class="ted-toc__list"><li><a href="#a">Глава</a></li></ul></div></nav><p>Пишите статьи блоками — текст</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector(':scope > p');
    ed.focus(); ed.updateState(); ed.afterChange({ immediate: true });
    ok(ed.editable.querySelector('.ted-toc__toggle'), 'кнопка «Скрыть» есть в поле правки');
    const t = p.firstChild; const i = t.data.indexOf('блоками');
    ed.focus();
    const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 7);
    getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
    ed.exec('italic');
    ed.history.undo();
    eq(getSelection().toString(), 'блоками');
    ed.exec('tc:error');
    ed.history.undo();
    eq(getSelection().toString(), 'блоками', 'и после цвета');
    ed.destroy();
  });
});

group('Выход из блока двойным Enter с клавиатуры (заказчик 30.11)', () => {
  test('Firefox: после выхода из списка курсор рядом с новым абзацем — ставим в абзац, буква без лишней строки (26.12)', () => {
    for (const [html, host] of [['<ul><li>пункт</li></ul><p><br></p><p>после</p>', (e) => e], ['<div class="ted-columns ted-columns--2"><div class="ted-columns__col"><ul><li>пункт</li></ul><p><br></p></div><div class="ted-columns__col"><p>два</p></div></div>', (e) => e.querySelector(".ted-columns__col")]]) {
      const ed = make('<p>x</p>', {}, { width: 1000 });
      ed.editable.innerHTML = html;
      const box = host(ed.editable);
      const p = box.querySelector(':scope > p');
      ed.editable.focus();
      const r = document.createRange(); r.setStart(box, [...box.childNodes].indexOf(p)); r.collapse(true);
      getSelection().removeAllRanges(); getSelection().addRange(r);
      ed.onInput({ inputType: 'insertParagraph', target: ed.editable });
      const a = getSelection().anchorNode;
      ok(a !== box && box.querySelector(':scope > p').contains(a), 'курсор в новом абзаце: ' + a.nodeName);
      ed.destroy();
    }
  });
  // Текст в конце блока, Enter, Enter — курсор в абзаце под блоком (решение 22.11: одна пустая строка выводит из блока).
  // Колонки — три Enter (две пустые строки можно), отдельный тест в blocks/columns/containers.test.js.
  const CASES = {
    'цитата': ['<blockquote><p>цитата</p></blockquote><p>после</p>', 'blockquote > p'],
    'список': ['<ul><li>пункт</li></ul><p>после</p>', 'li'],
    'нумерованный список': ['<ol><li>пункт</li></ol><p>после</p>', 'li'],
    'чек-лист': ['<ul class="ted-checklist"><li>пункт</li></ul><p>после</p>', 'li'],
    'выноска': ['<blockquote class="ted-callout"><p><strong>Заголовок</strong></p><p>текст</p></blockquote><p>после</p>', 'blockquote > p:last-child'],
    // аккордеон — как шаги: Enter, Enter в ответе — новый вопрос, Enter в пустом вопросе — выход (три Enter)
    'аккордеон': ['<div class="ted-accordion"><details class="ted-accordion__item" open><summary class="ted-accordion__q">Вопрос</summary><div class="ted-accordion__body"><p>ответ</p></div></details></div><p>после</p>', '.ted-accordion__body > p', 3],
    'вкладки': ['<div class="ted-tabs"><div class="ted-tabs__panel"><p class="ted-tabs__title">Один</p><div class="ted-tabs__body"><p>текст</p></div></div></div><p>после</p>', '.ted-tabs__body > p'],
    'код': ['<pre><code>x = 1</code></pre><p>после</p>', 'pre > code'],
  };
  for (const [name, [html, sel, times = 2]] of Object.entries(CASES)) {
    test(`${name}: текст и Enter ×${times} — курсор под блоком`, async () => {
      const ed = make(html, {}, { width: 1000 });
      try {
        const field = ed.editable.querySelector(sel);
        ok(field, 'поле найдено: ' + ed.getInnerHTML().slice(0, 120));
        ed.focus();
        const r = document.createRange(); r.selectNodeContents(field); r.collapse(false);
        getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
        const block = [...ed.editable.children].find((b) => b.contains(field));
        for (let i = 0; i < times; i++) {
          const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
          ed.editable.dispatchEvent(e);
          if (!e.defaultPrevented) document.execCommand('insertParagraph');
          await wait(10);
        }
        const a = getSelection().anchorNode;
        const top = [...ed.editable.children].find((b) => b === a || b.contains(a));
        ok(top && top !== block && !block.contains(a), `курсор вне блока, сейчас в: ${top ? top.outerHTML.slice(0, 80) : a && a.nodeName}`);
        ok(top && top.previousElementSibling === block, 'сразу под блоком');
      } finally { ed.destroy(); }
    });
  }
});
