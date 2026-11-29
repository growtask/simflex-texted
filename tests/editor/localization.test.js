import { group, test, eq, ok, wait } from '../harness.js';
import { make, Ted } from '../helpers.js';

group("Перевод интерфейса редактора и сайта", () => {
  test('«Ещё» → English: панель, меню, «Добавить блок», «Помощь», заглушки — без русских подписей; Русский — обратно', async () => {
    const CYR = /[А-Яа-яЁё]/;
    const ed = make('<h2>Заголовок статьи</h2><p>текст</p>', {}, { width: 1000 });
    try {
      ed.setLang('en');
      const bad = [];
      const scan = (root, where) => {
        for (const el of root.querySelectorAll('[aria-label], [data-tip], [placeholder], .ted-ui-item__label, .ted-ui-form__title, .ted-ui-tile__name, .ted-ui-help__row span, .ted-ui-help__text, .ted-ui-picker__title, .ted-ui-menu__group')) {
          if (el.closest('[lang="ru"]')) continue;   // «Русский» — название языка на нём самом
          for (const v of [el.getAttribute('aria-label'), el.getAttribute('data-tip'), el.getAttribute('placeholder'), el.matches('[aria-label], [data-tip], [placeholder]') ? '' : el.textContent]) if (v && CYR.test(v)) bad.push(`${where}: ${v}`);
        }
      };
      scan(ed.ui.querySelector('.ted-ui-toolbar'), 'панель');
      ed.toolbar.openMoreMenu(); scan(ed.popover.el, '«Ещё»'); ed.popover.close();
      ed.toolbar.openHelp(); scan(ed.popover.el, '«Помощь»'); ed.popover.close();
      ed.blockMenu.openPicker(ed.editable.lastElementChild); scan(ed.blockMenu.picker.panel, '«Добавить блок»'); ed.blockMenu.closePicker();
      eq(bad.join('\n'), '', 'всё переведено');
      ok(ed.editable.querySelector('h2').textContent === 'Заголовок статьи', 'текст статьи не переводится');
      ed.setLang('ru');
      eq(ed.ui.querySelector('.ted-ui-toolbar [aria-label]').getAttribute('aria-label'), 'Стиль текста', 'обратно на русский');
    } finally {
      ed.setLang('ru');
      try { localStorage.removeItem('ted-lang'); } catch (e) { /* */ }
      ed.destroy();
    }
  });

  // сайт texted 25.11: на /en/ оставались русские строки с числами и именами, заглушки CSS и подписи content.js (1.0.2)
  test('lang: en — все блоки: подписи, подсказки, заглушки (и нарисованные CSS) без русского; у .ted-ui lang="en" сразу', async () => {
    const CYR = /[А-Яа-яЁё]/;
    const ed = make('<p>x</p>', { lang: 'en' }, { width: 1000 });
    try {
      eq(ed.ui.getAttribute('lang'), 'en', 'язык на корне редактора — с создания');
      for (const type of ['accordion', 'background', 'quote', 'button', 'callout', 'checklist', 'columns', 'embed', 'facts', 'hr', 'iframe', 'image', 'gallery', 'video', 'audio', 'file', 'code', 'proscons', 'steps', 'table', 'tabs', 'toc', 'ul', 'ol', 'h3']) {
        const p = document.createElement('p'); p.innerHTML = '<br>';
        ed.editable.appendChild(p); ed.afterChange({ immediate: true });
        ed.focus();
        const r = document.createRange(); r.setStart(p, 0); r.collapse(true);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        ed.insertBlock(type);
        ed.popover.close();
      }
      await wait(50);
      ed.updatePlaceholders();
      const bad = new Set();
      for (const el of ed.ui.querySelectorAll('*')) {
        if (el.closest('.ted-ui-pop, .ted-ui-picker')) continue;
        if (!el.children.length && CYR.test(el.textContent)) bad.add(el.textContent.trim().slice(0, 50));
        for (const a of ['aria-label', 'title', 'placeholder', 'data-tip', 'data-tedui-ph', 'data-tedui-phline']) { const v = el.getAttribute(a); if (v && CYR.test(v)) bad.add(`@${a}: ${v}`); }
        for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps).content; if (c && c !== 'none' && CYR.test(c)) bad.add(`${ps} ${c}`); }
      }
      eq([...bad].join('\n'), '', 'всё на английском');
    } finally {
      ed.setLang('ru');
      try { localStorage.removeItem('ted-lang'); } catch (e) { /* */ }
      ed.destroy();
    }
  });

  test('tf: строки с подстановками переводятся целиком; дробные числа — 2,5 / 2.5', async () => {
    const { tf, num, setLang } = await import('../../resources/js/core/i18n.js');
    try {
      setLang('en');
      eq(tf('Загружено файлов: {n}', { n: 3 }), 'Files uploaded: 3');
      eq(tf('Галерея · {n} фото. У каждого фото своя подпись; ⠿ — переставить, карандаш — alt', { n: 4 }).startsWith('Gallery · 4 photos'), true);
      eq(num(2.5), '2.5');
      setLang('ru');
      eq(tf('Загружено файлов: {n}', { n: 3 }), 'Загружено файлов: 3');
      eq(num(2.5), '2,5');
    } finally {
      setLang('ru');
    }
  });

  test('content.js на странице lang="en": «Hide» у содержания, «Copy code» у кода', () => {
    ok(window.TedContent?.mount, 'content.js подключён');
    const box = document.createElement('div');
    box.className = 'ted-content';
    box.setAttribute('lang', 'en');
    box.innerHTML = Ted.clean('<nav class="ted-toc"><div class="ted-toc__panel"><p class="ted-toc__title">Contents</p><ol class="ted-toc__list"><li><a href="#a">A</a></li></ol></div></nav><pre data-lang="js"><code>let a;</code></pre>');
    document.body.appendChild(box);
    try {
      window.TedContent.mount(box);
      const toggle = box.querySelector('.ted-toc__toggle');
      ok(toggle && /^(Hide|Show)$/.test(toggle.textContent), 'английская подпись кнопки содержания');
      eq(box.querySelector('.ted-code-copy')?.getAttribute('aria-label'), 'Copy code');
    } finally {
      box.remove();
    }
  });
});
