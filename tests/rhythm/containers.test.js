import { group, test, eq } from '../harness.js';
import { make } from '../helpers.js';

group("Отступы между блоками в контейнерах", () => {
  const BODY = '<p>раз</p><p>два</p><h2>Заголовок</h2><p>три</p>';
  const HTML = '<div class="ted-tabs"><div class="ted-tabs__panel"><p class="ted-tabs__title">Т</p><div class="ted-tabs__body">' + BODY + '</div></div></div>'
    + '<div class="ted-accordion"><details class="ted-accordion__item" open><summary class="ted-accordion__q">В</summary><div class="ted-accordion__a"><div class="ted-accordion__body">' + BODY + '</div></div></details></div>'
    + '<div class="ted-columns ted-columns--2"><div class="ted-columns__col">' + BODY + '</div><div class="ted-columns__col"><p>x</p></div></div><p>после</p>';
  const gaps = (root, sel) => [...root.querySelector(sel).children].map((e) => getComputedStyle(e).marginTop + '/' + getComputedStyle(e).marginBottom).join(' ');
  const WANT = '0px/20px 0px/20px 40px/20px 0px/0px';
  test('в редакторе: как в статье — 20 между блоками, над заголовком 20 + 20', () => {
    const ed = make(HTML, {}, { width: 1000 });
    for (const sel of ['.ted-tabs__body', '.ted-accordion__body', '.ted-columns__col']) eq(gaps(ed.editable, sel), WANT, sel);
    ed.destroy();
  });
  test('на сайте: то же', () => {
    const box = document.createElement('div');
    box.className = 'ted-content';
    box.style.width = '900px';
    box.innerHTML = HTML;
    document.body.appendChild(box);
    try {
      for (const sel of ['.ted-tabs__body', '.ted-accordion__body', '.ted-columns__col']) eq(gaps(box, sel), WANT, sel);
    } finally { box.remove(); }
  });
});
