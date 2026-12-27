// Копирование и вставка блоков (Team, 26.12): блок не пропадает ни в буфере, ни при сохранении.
import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

const VIDEO = '<figure class="ted-media ted-media--video"><video src="/uf/files/a.mp4" controls></video></figure>';
const BLOCKS = {
  видео: [VIDEO, 'a.mp4'],
  картинка: ['<figure class="ted-media ted-media--image"><img src="/uf/images/p.webp" alt="альт"></figure>', 'p.webp'],
  файл: ['<figure class="ted-media ted-media--file"><a href="/uf/files/d.pdf" download>Договор</a></figure>', 'd.pdf'],
  кнопка: ['<div class="ted-button"><a href="https://example.com/knop">Нажать</a></div>', 'example.com/knop'],
  карточка: ['<div class="ted-embed"><div class="ted-embed__head"><span class="ted-embed__avatar">SS</span><span class="ted-embed__who"><span class="ted-embed__name">Кол</span></span></div><div class="ted-embed__foot"><a class="ted-embed__open" href="https://example.com/kart">Открыть</a></div></div>', 'example.com/kart'],
  аккордеон: [`<div class="ted-accordion"><details open><summary>Вопрос</summary><div><p>Ответ</p>${VIDEO.replace('a.mp4', 'akk.mp4')}</div></details></div>`, 'akk.mp4'],
  таблица: ['<table><tbody><tr><td>яч1</td><td>яч2</td></tr></tbody></table>', 'яч2'],
};

function textIn(el, last = false) {
  const walker = document.createTreeWalker(el, 4);
  let found = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) { found = n; if (!last) break; }
  return found;
}
function select(ed, a, from, b = a, to = from) {
  ed.editable.focus();
  getSelection().setBaseAndExtent(a, from, b, to);
}
function fire(ed, type, data = new DataTransfer()) {
  const e = new ClipboardEvent(type, { clipboardData: data, bubbles: true, cancelable: true });
  ed.editable.dispatchEvent(e);
  return { data, handled: e.defaultPrevented };
}
const TARGETS = {
  'пустой абзац': ['<p>нач</p><p>x</p>', (ed) => { const p = ed.editable.children[1]; p.innerHTML = '<br>'; select(ed, p, 0); }],
  'середина абзаца': ['<p>РазДва</p>', (ed) => select(ed, textIn(ed.editable), 3)],
  список: ['<ul><li>РазДва</li><li>б</li></ul>', (ed) => select(ed, textIn(ed.editable), 3)],
  ячейка: ['<table><tbody><tr><td>x</td><td>y</td></tr></tbody></table>', (ed) => select(ed, textIn(ed.editable.querySelector('td, th')), 1)],
  цитата: ['<blockquote><p>РазДва</p></blockquote>', (ed) => select(ed, textIn(ed.editable), 3)],
};

group('Копирование и вставка блоков', () => {
  for (const [name, [html, mark]] of Object.entries(BLOCKS)) {
    test(`${name}: копия выделения через блок вставляется и сохраняется в любом месте`, async () => {
      const ed = make(`<p>передний</p>${html}<p>задний</p>`, {}, { width: 1000 });
      select(ed, textIn(ed.editable.firstElementChild), 2, textIn(ed.editable.lastElementChild), 2);
      const { data, handled } = fire(ed, 'copy');
      ok(handled, 'буфер заполняет редактор');
      const copied = data.getData('text/html');
      ok(copied.includes(mark), `блок в буфере: ${copied}`);
      ok(!/ted-ui-|tedui|Добавить/.test(copied), `без служебного: ${copied}`);
      const lost = [];
      for (const [where, [start, place]] of Object.entries(TARGETS)) {
        ed.setHTML(start);
        place(ed);
        fire(ed, 'paste', data);
        await wait(0);
        const out = ed.getInnerHTML();
        if (!out.includes(mark) || !/редний/.test(out) || !/за/.test(out)) lost.push(`${where}: ${out}`);
        ed.setHTML(out);
        if (ed.getInnerHTML() !== out) lost.push(`${where}: после загрузки другое`);
      }
      eq(lost.join('\n'), '');
    });
  }

  test('выбранный блок: копируется и вырезается целиком, отмена возвращает', () => {
    const ed = make(`<p>а</p>${VIDEO}<p>б</p>`);
    ed.selectObject(ed.editable.children[1]);
    const { data } = fire(ed, 'cut');
    ok(data.getData('text/html').includes('a.mp4'), 'в буфере');
    ok(!ed.getInnerHTML().includes('a.mp4'), 'вырезан');
    ed.exec('undo');
    ok(ed.getInnerHTML().includes('a.mp4'), 'вернулся');
  });

  test('две вставки подряд: второй блок встаёт за первым, а не вместо него', () => {
    const ed = make('<p>а</p>');
    select(ed, textIn(ed.editable), 1);
    for (const name of ['a', 'b']) {
      const data = new DataTransfer();
      data.setData('text/html', VIDEO.replace('a.mp4', `${name}.mp4`));
      fire(ed, 'paste', data);
    }
    ok(/a\.mp4[\s\S]*b\.mp4/.test(ed.getInnerHTML()), ed.getInnerHTML());
  });

  test('абзац режется на месте блока, текст по краям сливается', () => {
    const ed = make('<p>РазДва</p>');
    select(ed, textIn(ed.editable), 3);
    const data = new DataTransfer();
    data.setData('text/html', `<p>один</p>${VIDEO}<p>два</p>`);
    fire(ed, 'paste', data);
    eq([...ed.editable.children].map((b) => (b.tagName === 'P' ? b.textContent : 'видео')).join('|'), 'Разодин|видео|дваДва');
  });

  test('живая разметка редактора со служебными кнопками: блок чистый и не внутри абзаца', () => {
    const src = make(`<p>а</p>${VIDEO}`);
    const live = src.editable.children[1].outerHTML;
    for (const html of [live, `<div><p>до</p>${live}</div>`, `<span>${live}</span>`]) {
      const ed = make('<p>РазДва</p>');
      select(ed, textIn(ed.editable), 3);
      const data = new DataTransfer();
      data.setData('text/html', html);
      data.setData('text/plain', 'x');
      fire(ed, 'paste', data);
      const out = ed.getInnerHTML();
      ok(out.includes('a.mp4'), out);
      ok(!/ted-ui-|Добавить подпись/.test(out), out);
      ok(!ed.editable.querySelector('p figure'), 'не в абзаце');
    }
  });

  test('блок, застрявший в абзаце, пункте или ячейке, при сохранении не теряется', () => {
    const ed = make('<p>РазДва</p><ul><li>п</li></ul><table><tbody><tr><td>x</td></tr></tbody></table>');
    for (const [i, el] of [ed.editable.querySelector('p'), ed.editable.querySelector('li'), ed.editable.querySelector('td, th')].entries()) {
      el.insertAdjacentHTML('beforeend', VIDEO.replace('a.mp4', `z${i}.mp4`));
    }
    const out = ed.getInnerHTML();
    for (const i of [0, 1, 2]) ok(out.includes(`z${i}.mp4`), `z${i}: ${out}`);
  });

  test('таблица вместе с другими блоками: вставляется всё, а не одна таблица', () => {
    const ed = make('<p></p>');
    select(ed, ed.editable.firstElementChild, 0);
    const data = new DataTransfer();
    data.setData('text/html', `<h2>Заголовок</h2><p>текст</p><table><tbody><tr><td>яч</td></tr></tbody></table>${VIDEO}`);
    data.setData('text/plain', 'Заголовок');
    fire(ed, 'paste', data);
    const out = ed.getInnerHTML();
    for (const part of ['Заголовок', 'текст', 'яч', 'a.mp4']) ok(out.includes(part), `${part}: ${out}`);
  });

  test('обычный текст копирует браузер', () => {
    const ed = make('<p>просто <strong>текст</strong></p>');
    select(ed, textIn(ed.editable), 1, textIn(ed.editable, true), 2);
    ok(!fire(ed, 'copy').handled);
  });
});