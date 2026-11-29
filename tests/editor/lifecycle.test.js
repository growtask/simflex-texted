import { group, test, eq, ok, wait } from '../harness.js';
import { make, select, typeText, html } from '../helpers.js';

group('Редактор: загрузка и сохранение HTML', () => {
  test('setHTML → getHTML с обёрткой и статистикой', () => {
    const ed = make('<h2>Заголовок</h2><p>Два слова</p>');
    const out = ed.getHTML();
    ok(out.startsWith('<div class="ted-content"'), out);
    ok(out.includes('data-words="3"') && out.includes('data-blocks="2"'), out);
    ok(out.includes('<h2>Заголовок</h2>') && out.includes('<p>Два слова</p>'), out);
  });
  test('stats: false убирает атрибуты', () => {
    const ed = make('<p>а</p>', { stats: false });
    ok(!ed.getHTML().includes('data-words'));
  });
  test('wrap: false — без обёртки', () => {
    const ed = make('<p>а</p>', { wrap: false });
    eq(ed.getHTML(), '<p>а</p>');
  });
  test('getStats', () => {
    const ed = make('<h2>Раз два</h2><p>три четыре пять</p>');
    const s = ed.getStats();
    ok(s.words === 5 && s.blocks === 2 && s.minutes === 1 && s.chars > 0, JSON.stringify(s));
  });
  test('старый HTML TinyMCE очищается', () => {
    const ed = make('<div style="color:red"><b>а</b></div>');
    eq(html(ed), '<p><strong>а</strong></p>');
  });
  test('onChange вызывается при изменении', async () => {
    let got = null;
    const ed = make('<p>а</p>', { onChange: (h) => { got = h; } });
    select(ed, 0, 1);
    typeText('б');
    await wait(400);
    ok(got && got.includes('аб'), String(got));
  });
});

group('Редактор: черновик (автосохранение)', () => {
  test('запись и восстановление', async () => {
    const key = `ted-test-${Date.now()}`;
    const ed = make('<p>а</p>', { autosave: key, autosaveDelay: 10 });
    select(ed, 0, 1);
    typeText('б');
    await wait(400);
    ok((localStorage.getItem(key) || '').includes('аб'), localStorage.getItem(key));
    ed.clearDraft();
    eq(localStorage.getItem(key), null);
  });
});
