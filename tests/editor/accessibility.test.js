import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

group("Клавиатура, роли и контраст", () => {
  const at = (ed, node, offset = 0) => {
    ed.focus();
    const r = document.createRange(); r.setStart(node, offset); r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    ed.updateState();
  };
  const press = (ed, code, extra) => ed.editable.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, ctrlKey: true, bubbles: true, cancelable: true, ...extra }));
  test('Ctrl+Shift+↑/↓ переносят блок с курсором, курсор остаётся в нём; Ctrl+. открывает меню блока (role=menu)', () => {
    const ed = make('<p>один</p><p>два</p><p>три</p>', {}, { width: 1000 });
    const order = () => [...ed.editable.children].map((e) => e.textContent).join(',');
    at(ed, ed.editable.children[1].firstChild, 1);
    press(ed, 'ArrowUp', { shiftKey: true });
    eq(order(), 'два,один,три');
    ok(ed.editable.children[0].contains(getSelection().anchorNode), 'курсор в перенесённом блоке');
    press(ed, 'ArrowDown', { shiftKey: true });
    press(ed, 'ArrowDown', { shiftKey: true });
    eq(order(), 'один,три,два');
    press(ed, 'Period');
    ok(ed.popover.isOpen && ed.popover.el.getAttribute('role') === 'menu', 'меню блока');
    ed.popover.close();
    ed.destroy();
  });
  test('Esc в тексте — фокус на редакторе целиком: следующий Tab ведёт к панели', () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    at(ed, ed.editable.firstChild.firstChild, 2);
    ed.editable.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    eq(document.activeElement, ed.ui);
    eq(ed.ui.getAttribute('tabindex'), '-1');
    ed.destroy();
  });
  test('тёмная тема: число «Ключевых цифр» — color1/light (читается на тёмной плитке)', () => {
    const ed = make('<ul class="ted-facts"><li><strong>10</strong><br>лет</li><li><strong>5</strong><br>x</li></ul><p>x</p>', {}, { width: 1000, theme: 'dark' });
    eq(getComputedStyle(ed.editable.querySelector('.ted-facts strong')).color, 'rgb(99, 161, 247)');
    ed.destroy();
  });
});

group("Фокус поля при открытии окна", () => {
  test('«Якорь»: поле названия в фокусе', async () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    const p = ed.editable.querySelector('p');
    ed.focus(); const r = document.createRange(); r.setStart(p.firstChild, 1); r.collapse(true);
    getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState();
    ed.exec('anchor');
    await wait(30);
    ok(document.activeElement && document.activeElement.classList.contains('ted-ui-input'), document.activeElement && document.activeElement.className);
    ed.popover.close();
    ed.destroy();
  });
});

group('Доступность окон, меню и шапки (29.11)', () => {
  const caret = (ed, node, offset = 0) => {
    ed.focus();
    const r = document.createRange(); r.setStart(node, offset); r.collapse(true);
    getSelection().removeAllRanges(); getSelection().addRange(r);
    ed.updateState();
  };
  const key = (k, extra = {}) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));
  test('окно с полями («Якорь») — диалог с названием из заголовка; Tab и Shift+Tab ходят по кругу внутри окна', async () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    try {
      caret(ed, ed.editable.querySelector('p').firstChild, 1);
      ed.exec('anchor');
      await wait(30);
      const pop = ed.popover.el;
      eq(pop.getAttribute('role'), 'dialog');
      const title = document.getElementById(pop.getAttribute('aria-labelledby'));
      eq(title && title.textContent, 'Якорь', 'название окна');
      const list = [...pop.querySelectorAll('button, input')].filter((x) => x.offsetParent !== null && !x.disabled);
      ok(list.length >= 2, 'в окне есть что выбрать: ' + list.length);
      list.at(-1).focus();
      key('Tab');
      eq(document.activeElement, list[0], 'Tab с последнего — на первый');
      key('Tab', { shiftKey: true });
      eq(document.activeElement, list.at(-1), 'Shift+Tab с первого — на последний');
      ok(pop.contains(document.activeElement), 'фокус не ушёл из окна');
    } finally { ed.popover.close(); ed.destroy(); }
  });
  test('меню: ↓ Home End — пункт подсвечен и назван программе чтения (aria-activedescendant); пробел выбирает', async () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    try {
      caret(ed, ed.editable.querySelector('p').firstChild, 1);
      ed.toolbar.openAlignMenu();
      await wait(20);
      const pop = ed.popover.el;
      eq(ed.toolbar.alignBtn.getAttribute('aria-controls'), pop.id, 'кнопка связана с меню');
      key('ArrowDown');
      const items = [...pop.querySelectorAll('.ted-ui-item')];
      const focused = () => items.find((x) => x.classList.contains('is-focus'));
      ok(focused(), 'пункт подсвечен');
      eq(document.activeElement.getAttribute('aria-activedescendant'), focused().id, 'пункт назван у элемента в фокусе');
      key('End');
      eq(focused(), items.at(-1), 'End — последний');
      key('Home');
      eq(focused(), items[0], 'Home — первый');
      key('End');
      key(' ');
      await wait(20);
      ok(!ed.popover.isOpen, 'меню закрылось');
      ok(ed.editable.querySelector('p').classList.contains('ted-align-right'), 'пробел выбрал «Справа»');
      ok(!document.querySelector('[aria-activedescendant]'), 'после закрытия ссылки на пункт нет');
    } finally { ed.popover.close(); ed.destroy(); }
  });
  test('шапка (role=toolbar): ← → Home End переводят фокус между видимыми кнопками', () => {
    const ed = make('<p>текст</p>', {}, { width: 1000 });
    try {
      const btns = [...ed.toolbar.el.querySelectorAll(':scope > button')].filter((b) => !b.hidden && b.offsetParent !== null);
      btns[0].focus();
      ed.toolbar.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      eq(document.activeElement, btns[1], '→ — следующая');
      ed.toolbar.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
      eq(document.activeElement, btns.at(-1), 'End — последняя');
      ed.toolbar.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      eq(document.activeElement, btns[0], '→ с последней — на первую');
      ed.toolbar.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
      eq(document.activeElement, btns[0]);
    } finally { ed.destroy(); }
  });
});
