import { group, test, eq, ok } from '../harness.js';
import { make } from '../helpers.js';

group("Выбор файла из библиотеки", () => {
  test('в «Изображение» из библиотеки не вставляется pdf — сообщение, картинка вставляется; поздний ответ старого окна не применяется', async () => {
    let calls = 0;
    let first;
    const ed = make('<p>x</p>', { mediaSource: 'manager', pickFile: (o) => { calls++; if (calls === 1) return new Promise((r) => { first = r; }); ok(o.accept.includes('image/') && o.extensions.includes('webp'), 'менеджеру передан вид'); return [{ url: '/uf/files/price.pdf', name: 'price.pdf' }, { url: '/uf/images/a.webp', alt: 'A' }]; } }, { width: 1000 });
    const said = [];
    ed.toast = (m) => said.push(m);
    const stale = ed.chooseMedia('image', { multiple: true });   // окно закрыли без выбора — ответа нет
    const r = await ed.chooseMedia('image', { multiple: true });
    eq(r.assets.map((a) => a.url).join(), '/uf/images/a.webp');
    ok(/price\.pdf — не изображение/.test(said.join(' ')), said.join(' | '));
    first([{ url: '/uf/images/late.webp' }]);
    eq((await stale).assets.length, 0, 'поздний ответ не применён');
    ed.destroy();
  });
});
