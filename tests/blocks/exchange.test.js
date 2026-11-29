import { group, test, eq, ok } from '../harness.js';
import { Ted } from '../helpers.js';

const { blocks } = await (await fetch(new URL('../../bin/build.json', import.meta.url))).json();
const definitions = await Promise.all(blocks.map(async (name) => [
  name,
  await (await fetch(new URL(`../../blocks/${name}/block.json`, import.meta.url))).json(),
]));

const samples = {
  p: '<p>Обычный абзац</p>',
  heading: '<h2>Раздел</h2><h3>Подраздел</h3><h4>Третий уровень</h4><h5>Четвёртый уровень</h5><h6>Пятый уровень</h6>',
  list: '<ul><li>Пункт</li></ul><ol><li>Первый</li></ol>',
  background: '<p class="ted-bg-gray">Заметка на фоне</p>',
  button: '<div class="ted-button"><a class="ted-button__btn" href="/catalog">Каталог</a></div>',
  embed: '<div class="ted-embed"><div class="ted-embed__head"><span class="ted-embed__who">'
    + '<span class="ted-embed__name">Весенняя коллекция</span></span></div><div class="ted-embed__foot">'
    + '<a class="ted-embed__open" href="https://example.test/article">Открыть</a></div></div>',
  iframe: '<figure class="ted-iframe"><iframe src="https://example.test/frame" title="Карта"></iframe></figure>',
  media: '<figure class="ted-media ted-media--image"><img src="/uf/images/photo.webp" alt="Фото"><figcaption>Подпись</figcaption></figure>'
    + '<figure class="ted-media ted-media--gallery"><figure><img src="/uf/images/one.webp" alt="Первый кадр"></figure>'
    + '<figure><img src="/uf/images/two.webp" alt="Второй кадр"></figure></figure>'
    + '<figure class="ted-media ted-media--video"><video src="/uf/video/clip.webm" controls></video></figure>'
    + '<figure class="ted-media ted-media--audio"><audio src="/uf/audio/clip.mp3" controls></audio></figure>'
    + '<figure class="ted-media ted-media--file"><a href="/uf/files/note.pdf" download>Документ</a></figure>',
  tabs: '<div class="ted-tabs" data-ted-tabs><div class="ted-tabs__panel"><p class="ted-tabs__title">Описание</p>'
    + '<div class="ted-tabs__body"><p>Первая вкладка объясняет идею.</p></div></div></div>',
};

// Что Markdown передаёт для каждого блока: структуру Markdown или текст и ссылки для составных блоков.
const markdownKeeps = {
  hr: ['<hr>'],
  p: ['Обычный абзац'],
  heading: ['<h2>Раздел</h2>', '<h3>Подраздел</h3>'],
  list: ['<ul>', '<ol>', 'Первый'],
  blockquote: ['<blockquote>', 'Лучший способ'],
  callout: ['ted-callout', 'Полезно знать', 'Короткие заметки'],
  background: ['Заметка на фоне'],
  pre: ['<pre', 'memory_get_usage'],
  checklist: ['ted-checklist', 'Подготовьте материалы'],
  steps: ['Выберите товар', 'Добавьте в корзину'],
  facts: ['120+', 'стран'],
  proscons: ['Плюсы', 'Минусы', 'Чистый звук'],
  button: ['Каталог', 'href="/catalog"'],
  iframe: ['href="https://example.test/frame"'],
  embed: ['Весенняя коллекция'],
  product: ['Наушники Studio 5'],
  media: ['/uf/images/photo.webp', 'Подпись', '/uf/images/one.webp', '/uf/images/two.webp', '/uf/video/clip.webm', '/uf/audio/clip.mp3', '/uf/files/note.pdf'],
  table: ['<table', '<th>Тариф</th>', '990 ₽'],
  accordion: ['Как долго идёт доставка?', 'От одного до трёх дней.'],
  tabs: ['Описание', 'Первая вкладка объясняет идею.'],
  toc: [],
  columns: ['Доставка', 'От одного до трёх дней.', 'Возврат', 'В течение двух недель.'],
};

group('Обмен документа для каждого блока из реестра', () => {
  for (const [name, definition] of definitions) {
    const sample = samples[name] ?? definition.menu?.sample;
    test(`Обмен JSON: ${name} восстанавливает разметку`, () => {
      ok(sample, `добавьте пример ${name}`);
      const html = Ted.clean(sample);
      ok(html.trim(), 'пример остаётся после очистки');
      const saved = JSON.parse(JSON.stringify(Ted.toBlocks(html)));
      ok(saved.length > 0, 'JSON содержит блоки');
      eq(Ted.fromBlocks(saved), html);
    });

    test(`Обмен Markdown: ${name} сохраняет доступное содержимое`, () => {
      const fragments = markdownKeeps[name];
      ok(fragments, `добавьте ожидаемый экспорт ${name}`);
      const markdown = Ted.toMarkdown(sample);
      if (name === 'toc') {
        eq(markdown.trim(), '', 'содержание собирается заново из заголовков');
        return;
      }
      const restored = Ted.fromMarkdown(markdown);
      for (const fragment of fragments) {
        ok(restored.includes(fragment), `${fragment}: ${restored}`);
      }
    });
  }
});
