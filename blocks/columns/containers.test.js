import { group, test, eq, ok } from '../../tests/harness.js';
import { make } from '../../tests/helpers.js';

group("Навигация и перенос в контейнерах", () => {
  const at = (ed, node, offset = 0) => {
    ed.focus();
    const r = document.createRange();
    r.setStart(node, offset);
    r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    ed.updateState();
  };
  const key = (ed, k, shift = false) => {
    const e = new KeyboardEvent('keydown', { key: k, shiftKey: shift, bubbles: true, cancelable: true });
    ed.editable.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const COLS = '<div class="ted-columns ted-columns--2"><div class="ted-columns__col"><p>Лево</p></div><div class="ted-columns__col"><p>Право</p></div></div><p>после</p>';
  test('Tab — в следующую колонку, Shift+Tab — обратно', () => {
    const ed = make(COLS, {}, { width: 1000 });
    const [a, b] = ed.editable.querySelectorAll('.ted-columns__col > p');
    at(ed, a.firstChild, 2);
    ok(key(ed, 'Tab'), 'Tab обработан');
    ok(b.contains(getSelection().anchorNode), 'курсор во второй колонке');
    ok(key(ed, 'Tab', true), 'Shift+Tab обработан');
    ok(a.contains(getSelection().anchorNode), 'курсор в первой колонке');
    ed.destroy();
  });
  test('последняя колонка: две пустые строки и Enter — выход из колонок, пустые строки убраны', () => {
    const ed = make(COLS, {}, { width: 1000 });
    const col = ed.editable.querySelectorAll('.ted-columns__col')[1];
    const e1 = document.createElement('p'); e1.appendChild(document.createElement('br'));
    const e2 = document.createElement('p'); e2.appendChild(document.createElement('br'));
    col.append(e1, e2);
    at(ed, e2, 0);
    ok(key(ed, 'Enter'), 'Enter обработан');
    eq(col.children.length, 1, 'в колонке осталась строка с текстом');
    const after = ed.editable.querySelector('.ted-columns').nextElementSibling;
    ok(after && after.tagName === 'P' && !after.textContent.trim(), 'новый пустой абзац под колонками');
    ok(after.contains(getSelection().anchorNode) || getSelection().anchorNode === after, 'курсор в нём');
    ed.destroy();
  });
  test('одна пустая строка в конце колонки — Enter остаётся в колонке (пустую строку поставить можно)', () => {
    const ed = make(COLS, {}, { width: 1000 });
    const col = ed.editable.querySelectorAll('.ted-columns__col')[1];
    const e1 = document.createElement('p'); e1.appendChild(document.createElement('br'));
    col.append(e1);
    at(ed, e1, 0);
    ok(!ed.columns.onEnter(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })), 'не выход');
    ed.destroy();
  });
  test('курсор в блоке ответа аккордеона — кнопки ⠿ 🗑 у этого блока; удаление последнего блока ответа оставляет пустую строку', () => {
    const ed = make('<div class="ted-accordion"><div class="ted-accordion__item"><div class="ted-accordion__q">В</div><div class="ted-accordion__body"><p>Один</p><p>Два</p></div></div></div><p>после</p>', {}, { width: 1000 });
    const [one, two] = ed.editable.querySelectorAll('.ted-accordion__body > p');
    at(ed, two.firstChild, 1);
    eq(ed.handle.focused, two, 'кнопки у внутреннего блока');
    ed.handle.remove(two);
    ed.handle.remove(one);
    const body = ed.editable.querySelector('.ted-accordion__body');
    ok(body && body.children.length === 1 && !body.textContent.trim(), 'в ответе пустая строка: ' + (body && body.innerHTML));
    ed.destroy();
  });
  test('во второй колонке кнопки блока — строкой над блоком справа (слева соседняя колонка)', () => {
    const ed = make(COLS, {}, { width: 1000 });
    const b = ed.editable.querySelectorAll('.ted-columns__col > p')[1];
    at(ed, b.firstChild, 1);
    eq(ed.handle.focused, b);
    const c = ed.handle.controls.getBoundingClientRect();
    const r = b.getBoundingClientRect();
    ok(c.bottom <= r.top + 2 && c.right <= r.right + 2 && c.left >= r.left - 2, 'над блоком в его пределах: ' + JSON.stringify([c.left, c.top, c.right, c.bottom, r.left, r.top, r.right]));
    ed.destroy();
  });
  test('перенос блока из ответа аккордеона в документ и из документа в колонку (crossTarget + endDrag)', () => {
    const ed = make('<div class="ted-accordion"><div class="ted-accordion__item"><div class="ted-accordion__q">В</div><div class="ted-accordion__body"><p>Один</p><p>Два</p></div></div></div><p>после</p>' + COLS, {}, { width: 1000 });
    const two = ed.editable.querySelectorAll('.ted-accordion__body > p')[1];
    const after = ed.editable.querySelector(':scope > p');
    ed.handle.startDrag(two, two.getBoundingClientRect().top + 4, null, two.getBoundingClientRect().left + 4);
    const ar = after.getBoundingClientRect();
    ed.handle.onDrag({ clientX: ar.left + 20, clientY: ar.bottom - 2, buttons: 1 });
    ok(ed.handle.drag.cross && ed.handle.drag.cross.parent === ed.editable, 'место — в документе');
    ed.handle.endDrag(false);
    eq(two.parentNode, ed.editable, 'вышел из аккордеона');
    const col = ed.editable.querySelectorAll('.ted-columns__col')[1];
    ed.handle.startDrag(after, after.getBoundingClientRect().top + 4, null, after.getBoundingClientRect().left + 4);
    const cr = col.getBoundingClientRect();
    ed.handle.onDrag({ clientX: cr.left + 20, clientY: cr.bottom - 2, buttons: 1 });
    ed.handle.endDrag(false);
    eq(after.parentNode, col, 'абзац во второй колонке');
    ed.destroy();
  });
  test('контейнер в тело другого контейнера не переносится', () => {
    const ed = make('<div class="ted-accordion"><div class="ted-accordion__item"><div class="ted-accordion__q">В</div><div class="ted-accordion__body"><p>Один</p></div></div></div>' + COLS, {}, { width: 1000 });
    const acc = ed.editable.querySelector('.ted-accordion');
    const col = ed.editable.querySelector('.ted-columns__col');
    ed.handle.startDrag(acc, acc.getBoundingClientRect().top + 4, null, acc.getBoundingClientRect().left + 4);
    const cr = col.getBoundingClientRect();
    ed.handle.onDrag({ clientX: cr.left + 20, clientY: cr.top + 4, buttons: 1 });
    ed.handle.endDrag(false);
    eq(acc.parentNode, ed.editable, 'аккордеон остался в документе');
    ed.destroy();
  });
});

group('Колонки: выход Enter с клавиатуры (заказчик 30.11)', () => {
  const press = (ed, k) => { const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); ed.editable.dispatchEvent(e); return e; };
  const end = (ed, el) => { ed.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r); ed.updateState(); };
  const COLS = '<div class="ted-columns ted-columns--2"><div class="ted-columns__col"><p>Лево</p></div><div class="ted-columns__col"><p>Право</p></div></div><p>после</p>';
  test('первая колонка: текст, Enter, Enter, Enter — курсор в начале второй колонки, пустые строки убраны', () => {
    const ed = make(COLS, {}, { width: 1000 });
    try {
      const [c1, c2] = ed.editable.querySelectorAll('.ted-columns__col');
      end(ed, c1.querySelector('p'));
      press(ed, 'Enter'); press(ed, 'Enter');
      eq(c1.children.length, 3, 'две пустые строки поставить можно');
      press(ed, 'Enter');
      eq(c1.children.length, 1, 'пустые строки убраны: ' + c1.innerHTML);
      const a = getSelection().anchorNode;
      ok(c2.contains(a), 'курсор во второй колонке');
      eq(getSelection().getRangeAt(0).startOffset, 0, 'в начале');
    } finally { ed.destroy(); }
  });
  test('последняя колонка: текст, Enter, Enter, Enter — новый абзац под колонками', () => {
    const ed = make(COLS, {}, { width: 1000 });
    try {
      const c2 = ed.editable.querySelectorAll('.ted-columns__col')[1];
      end(ed, c2.querySelector('p'));
      press(ed, 'Enter'); press(ed, 'Enter'); press(ed, 'Enter');
      eq(c2.children.length, 1);
      const after = ed.editable.querySelector('.ted-columns').nextElementSibling;
      ok(after.contains(getSelection().anchorNode) || getSelection().anchorNode === after, 'курсор под колонками');
    } finally { ed.destroy(); }
  });
});
