// Телефон: все меню и окна — листом снизу, как в Team (заказчик 27.12).
import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

/** Редактор на «телефоне»: порог листа — по ширине экрана (sheet.js → PHONE), остальные запросы — настоящие. */
async function onPhone(html, options, run) {
  const real = window.matchMedia;
  window.matchMedia = (q) => (q === '(max-width: 600px)' ? { matches: true, addEventListener() {}, removeEventListener() {} } : real.call(window, q));
  const ed = make(html, options, { width: 390 });
  try { await run(ed); } finally {
    ed.popover.close();
    if (ed.blockMenu.picker) ed.blockMenu.closePicker();
    window.matchMedia = real;
    document.querySelectorAll('.ted-ui-sheet').forEach((x) => x.remove());
  }
}
const sheet = () => [...document.querySelectorAll('.ted-ui-sheet:not(.is-closing)')].at(-1);
const titleOf = (s) => s.querySelector('.ted-ui-form__title, .ted-ui-picker__title').textContent;
const closeOf = (s) => [...s.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Закрыть');
function select(ed, from = 0, to = from) {
  const text = ed.editable.querySelector('p').firstChild;
  ed.editable.focus();
  getSelection().setBaseAndExtent(text, from, text, to);
}

group('Телефон: листы снизу', () => {
  test('каждое меню и окно — лист с названием и крестиком; крестик закрывает', () => onPhone('<p>Первый абзац</p><pre><code>a</code></pre><p>б</p>', {}, async (ed) => {
    const p = () => ed.editable.querySelector('p');
    const all = {
      'Стиль текста': () => ed.toolbar.styleBtn.click(),
      Выравнивание: () => ed.toolbar.alignBtn.click(),
      Цвет: () => ed.toolbar.colorBtn.click(),
      Медиа: () => ed.toolbar.mediaBtn.click(),
      Ещё: () => ed.toolbar.moreBtn.click(),
      'Горячие клавиши': () => ed.toolbar.helpBtn.click(),
      Ссылка: () => ed.openLink(),
      Якорь: () => ed.openAnchor(),
      'Меню блока': () => ed.handle.openMenu(p(), ed.ui),
      'Язык кода': () => ed.handle.openLangMenu(ed.editable.querySelector('pre')),
      'Добавить блок': () => ed.blockMenu.openPicker(),
    };
    for (const [name, open] of Object.entries(all)) {
      select(ed, 0, 6);
      open();
      const s = sheet();
      ok(s, `${name}: лист`);
      eq(titleOf(s), name);
      eq(s.querySelectorAll('.ted-ui-pop.is-sheet, .ted-ui-picker.is-sheet').length, 1, name);
      closeOf(s).click();
      ok(!sheet(), `${name}: закрылся`);
      ok(!ed.popover.isOpen && !ed.blockMenu.picker, `${name}: закрыт и в редакторе`);
    }
  }));

  test('выбранный пункт — с галочкой, выбор действует на выделенный абзац', () => onPhone('<p>Первый абзац</p>', {}, async (ed) => {
    select(ed, 2);
    ed.toolbar.styleBtn.click();
    const active = sheet().querySelector('.ted-ui-item.is-active');
    eq(active.querySelectorAll('svg').length, 2, 'значок и галочка');
    sheet().querySelector('[data-value="h2"]').click();
    ok(/^<h2/.test(ed.getInnerHTML()), ed.getInnerHTML());
    ok(!sheet(), 'закрылся после выбора');
  }));

  test('нажатие мимо закрывает лист и не доходит до статьи', () => onPhone('<p>Первый абзац</p>', {}, async (ed) => {
    select(ed, 2);
    ed.toolbar.alignBtn.click();
    const shade = sheet().querySelector('.ted-ui-sheet__shade');
    let reached = 0;
    const count = () => { reached += 1; };
    ed.ui.addEventListener('click', count);
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    shade.dispatchEvent(down);
    shade.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    ed.ui.removeEventListener('click', count);
    ok(!sheet() && !ed.popover.isOpen, 'закрыт');
    ok(down.defaultPrevented, 'курсор остаётся в статье');
    eq(reached, 0);
    eq(getSelection().anchorOffset, 2);
  }));

  test('закрыли лист без выбора — курсор там же, где был (Team 27.12)', () => onPhone('<p>Первый абзац</p>', {}, async (ed) => {
    const p = () => ed.editable.querySelector('p');
    const shade = (s) => s.querySelector('.ted-ui-sheet__shade').click();
    const cancel = (s) => [...s.querySelectorAll('button')].find((b) => b.textContent === 'Отмена').click();
    const cases = [
      ['Все блоки, мимо', () => ed.toolbar.allBlocksBtn.click(), shade],
      ['Все блоки, крестик', () => ed.toolbar.allBlocksBtn.click(), (s) => closeOf(s).click()],
      ['Ссылка, мимо', () => ed.openLink(), shade],
      ['Ссылка, крестик', () => ed.openLink(), (s) => closeOf(s).click()],
      ['Ссылка, «Отмена»', () => ed.openLink(), cancel],
      ['Якорь, мимо', () => ed.openAnchor(), shade],
      ['Меню блока, мимо', () => ed.handle.openMenu(p(), ed.ui), shade],
    ];
    for (const [name, open, shut] of cases) {
      select(ed, 3, 6);
      open();
      await wait(60);   // поле листа забирает фокус
      shut(sheet());
      await wait(30);
      eq(document.activeElement, ed.editable, `${name}: фокус в тексте`);
      eq([getSelection().anchorOffset, getSelection().focusOffset].join(), '3,6', name);
      ok(p().contains(getSelection().anchorNode), name);
    }
    // курсора в тексте не было — лист его не ставит: иначе на телефоне выскочит клавиатура
    getSelection().removeAllRanges();
    ed.editable.blur();
    ed.toolbar.allBlocksBtn.click();
    await wait(60);
    shade(sheet());
    await wait(30);
    ok(document.activeElement !== ed.editable, 'фокус не ставится сам');
  }));

  test('вышли из режима «на весь экран» — лист закрыт, курсор в тексте', () => onPhone('<p>Первый абзац</p>', {}, async (ed) => {
    ed.toolbar.expander.openTab();
    for (const open of [() => ed.toolbar.allBlocksBtn.click(), () => ed.toolbar.styleBtn.click()]) {
      if (!ed.toolbar.expander.on) ed.toolbar.expander.openTab();
      select(ed, 3);
      open();
      await wait(60);
      ok(sheet(), 'лист открыт');
      ed.toolbar.expander.close();
      await wait(30);
      ok(!sheet(), 'лист закрыт');
      eq(getSelection().anchorOffset, 3);
    }
  }));

  test('«Превратить в…» — в том же листе, с возвратом назад', () => onPhone('<p>Первый абзац</p>', {}, async (ed) => {
    ed.handle.openMenu(ed.editable.querySelector('p'), ed.ui);
    sheet().querySelector('[data-value="convert"]').click();
    eq(document.querySelectorAll('.ted-ui-sheet:not(.is-closing)').length, 1);
    ok(sheet().querySelector('.is-active svg + .ted-ui-item__label + svg'), 'галочка у текущего вида');
    sheet().querySelector('[data-value="back"]').click();
    ok(sheet().querySelector('[data-value="duplicate"]'), 'снова меню блока');
  }));

  test('подсказки под полем — внутри листа, поле остаётся на месте', () => onPhone('<h2>Глава</h2><p>а</p>', {
    products: { search: async () => [{ id: 1, name: 'Куртка' }], get: async () => ({ id: 1, name: 'Куртка', url: '/k' }) },
  }, async (ed) => {
    ed.setHTML('<div class="ted-product" data-ted-product="1"><div class="ted-product__text"><p class="ted-product__name">Т</p></div></div><p>а</p>');
    ed.products.open(ed.editable.querySelector('.ted-product'));
    const input = sheet().querySelector('.ted-ui-input');
    input.value = 'кур';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(20);
    const list = sheet().querySelector('.ted-ui-pop.is-inset');
    ok(list && list.textContent.includes('Куртка'), 'список в листе');
    eq(document.querySelectorAll('.ted-ui-sheet:not(.is-closing)').length, 1);
    list.querySelector('.ted-ui-item').click();
    await wait(20);
    eq(input.value, 'Куртка');
    ok(ed.popover.isOpen, 'окно открыто');
  }));

  test('компьютер с узким редактором: меню обычные, не лист', () => {
    const ed = make('<p>Первый абзац</p>', {}, { width: 390 });
    select(ed, 2);
    ed.toolbar.styleBtn.click();
    ok(ed.popover.isOpen && !sheet());
    ed.popover.close();
  });
});