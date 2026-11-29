import { group, test, eq, ok } from '../harness.js';
import { Ted, make } from '../helpers.js';

const DOC = [
  { type: 'h2', text: 'Заголовок <b>' },
  { type: 'p', text: 'Строка 1\nстрока 2', bg: 'gray', align: 'center' },
  { type: 'ul', items: ['Раз', 'Два'] },
  { type: 'checklist', items: [{ text: 'Сделано', checked: true }, 'Нет'] },
  { type: 'steps', items: [{ title: 'Шаг', text: 'Описание' }] },
  { type: 'callout', title: 'Совет', text: 'Текст' },
  { type: 'facts', items: [{ value: '120+', label: 'стран' }, { value: '4,8', label: 'оценка' }] },
  { type: 'proscons', pros: { items: ['Быстро'] }, cons: { items: ['Дорого'] } },
  { type: 'quote', text: 'Цитата', author: { name: 'Анна', role: 'Редактор' } },
  { type: 'code', lang: 'js', code: 'let a = 1 < 2;' },
  { type: 'hr' },
  { type: 'image', url: '/uf/images/a.webp', alt: 'Фото', caption: 'Подпись' },
  { type: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', embed: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' },
  { type: 'file', items: [{ url: '/uf/files/a.pdf', name: 'Прайс' }] },
];

group('JSON-блоки → HTML (для агентов)', () => {
  test('все типы превращаются в разметку, которую редактор понимает без потерь', () => {
    const html = Ted.fromBlocks(DOC);
    for (const cls of ['ted-bg-gray', 'ted-align-center', 'ted-checklist', 'ted-checked', 'ted-steps', 'ted-callout', 'ted-facts', 'ted-proscons', 'ted-author', 'ted-media--image', 'ted-media--video', 'ted-media--file']) ok(html.includes(cls), cls + ': ' + html);
    ok(html.includes('data-lang="js"') && html.includes('&lt;') && !html.includes('<b>'), 'текст экранирован');
    const ed = make(html);
    eq(ed.getInnerHTML(), html, 'загрузка и сохранение ничего не меняют');
  });

  test('текст не может внести разметку, неизвестные типы и опасные адреса отбрасываются', () => {
    const skipped = [];
    const html = Ted.fromBlocks([{ type: 'p', text: '<img src=x onerror=alert(1)>' }, { type: 'bogus' }, { type: 'image', url: 'javascript:alert(1)', alt: '"><script>' }], { skipped });
    ok(!/<img src=x|<script|javascript:|onerror=\w/.test(html.replace(/&lt;img src=x onerror=alert\(1\)&gt;/, '')), html);
    eq(skipped.join(), 'bogus');
  });

  test('опция blocks ограничивает набор: выноска и цифры превращаются в текст', () => {
    const html = Ted.fromBlocks(DOC, { blocks: 'text' });
    ok(!/ted-callout|ted-facts|<pre|ted-media/.test(html) && html.includes('Совет'), html);
  });

  // 29.11: описание полями у всех блоков (нейросеть собирает таблицу, аккордеон, вкладки…), выгрузка — полями, а не кусками HTML
  const DOC2 = [
    { type: 'h2', text: 'Раздел', anchor: 'razdel' },
    { type: 'toc', title: 'Содержание', items: [{ text: 'Раздел', anchor: 'razdel' }] },
    { type: 'table', rows: [['Тариф', 'Цена', 'Итого'], ['Базовый', '990', { text: '1 980', formula: '=B2*2' }]], caption: 'Цены' },
    { type: 'accordion', items: [{ question: 'Вопрос?', blocks: [{ type: 'p', text: 'Ответ' }, { type: 'ul', items: ['раз', 'два'] }] }] },
    { type: 'tabs', items: [{ title: 'Описание', blocks: [{ type: 'p', text: 'Первая' }] }, { title: 'Доставка', blocks: [{ type: 'p', text: 'Вторая' }] }] },
    { type: 'columns', columns: [{ blocks: [{ type: 'p', text: 'Левая' }] }, { blocks: [{ type: 'p', text: 'Правая' }] }] },
    { type: 'button', buttons: [{ text: 'Каталог', url: '/catalog' }, { text: 'Акции', url: '/sale', newTab: true }], align: 'center' },
    { type: 'button', buttons: [{ text: 'Купить', url: '/buy' }], banner: { title: 'Скидка', text: 'До конца недели' } },
    { type: 'product', name: 'Наушники', price: '12 900 ₽', oldPrice: '16 900 ₽', url: '/catalog/1' },
    { type: 'embed', url: 'https://blog.example.com/post', title: 'Статья', text: 'Описание', sub: 'blog.example.com' },
    { type: 'iframe', url: 'https://example.com/widget', ratio: '4:3' },
  ];
  test('все блоки описываются полями: сборка, выгрузка обратно теми же полями, без потерь (29.11)', () => {
    const html = Ted.fromBlocks(DOC2);
    for (const cls of ['ted-toc', 'ted-table', 'data-formula="=B2*2"', 'ted-accordion', 'ted-tabs', 'ted-columns--2', 'ted-button__btn--secondary', 'ted-button--banner', 'ted-product', 'ted-embed', 'data-ratio="4:3"']) ok(html.includes(cls), cls + ': ' + html);
    const back = Ted.toBlocks(html);
    eq(back.filter((b) => b.type === 'html').map((b) => b.html).join('\n'), '', 'ничего не выгружено куском HTML');
    eq(back.map((b) => b.type).join(), DOC2.map((b) => b.type).join());
    eq(Ted.fromBlocks(back), html, 'выгрузка → сборка без потерь');
    const ed = make(html);
    eq(ed.getInnerHTML(), html, 'редактор открывает собранное без изменений');
    // старые 12 видов — тоже полями
    eq(Ted.toBlocks(Ted.fromBlocks(DOC)).filter((b) => b.type === 'html').length, 0, 'простые блоки — полями');
  });

  test('блок с оформлением, которое полями не описать (жирный, цвет), выгружается куском HTML без потерь', () => {
    const html = Ted.clean('<p>Обычный <strong>жирный</strong></p><ul class="ted-checklist"><li>Пункт <a href="/x">ссылкой</a></li></ul>');
    const back = Ted.toBlocks(html);
    eq(back.map((b) => b.type).join(), 'html,html');
    eq(Ted.fromBlocks(back), html);
  });
});
