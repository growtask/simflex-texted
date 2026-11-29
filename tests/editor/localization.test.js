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

group('Письмо справа налево и ввод через IME (29.11)', () => {
  test('абзац на иврите или арабском сам получает dir="auto"; русский — без атрибута; убрали буквы — атрибута нет', () => {
    const ed = make('<p>שלום עולם</p><h2>مرحبا</h2><p>Привет</p><ul><li>פריט</li><li>пункт</li></ul>', {}, { width: 1000 });
    try {
      const html = ed.getInnerHTML();
      ok(/<p dir="auto">שלום/.test(html), html);
      ok(/<h2 dir="auto"[^>]*>مرحبا/.test(html), 'заголовок на арабском');
      ok(/<p>Привет<\/p>/.test(html), 'русский абзац без dir');
      ok(/<li dir="auto">פריט<\/li>\s*<li>пункт<\/li>/.test(html), 'пункты — по своему тексту: ' + html);
      eq(getComputedStyle(ed.editable.querySelector('p')).direction, 'rtl', 'иврит — справа налево');
      ed.setHTML('<table><tr><th>שם</th><th>מחיר</th></tr><tr><td>ספר</td><td>10</td></tr></table>');
      ok(/<figure class="ted-table" dir="rtl">/.test(ed.getInnerHTML()) && /<th dir="auto">שם<\/th>/.test(ed.getInnerHTML()), 'таблица: столбцы справа налево — ' + ed.getInnerHTML());
      ed.setHTML('<p>Только русский</p>');
      ok(!/dir=/.test(ed.getInnerHTML()), 'обычная статья не меняется');
    } finally { ed.destroy(); }
  });
  test('цитата на иврите: линия и отступ справа (логические отступы блоков)', () => {
    const ed = make('<blockquote><p>ציטוט ארוך</p></blockquote>', {}, { width: 1000 });
    try {
      const bq = ed.editable.querySelector('blockquote');
      eq(bq.getAttribute('dir'), 'rtl', 'цитата — по первой букве');
      const cs = getComputedStyle(bq);
      ok(parseFloat(cs.paddingRight) > 10 && parseFloat(cs.paddingLeft) === 0, `отступ справа: ${cs.paddingLeft} / ${cs.paddingRight}`);
      const line = getComputedStyle(bq, '::before');
      eq(line.right, '0px', 'линия у правого края');
    } finally { ed.destroy(); }
  });
  test('опция dir: "rtl" — вся статья справа налево, сохраняется в обёртке и так же открывается; интерфейс слева направо', () => {
    const ed = make('<p>Текст</p>', { dir: 'rtl' }, { width: 1000 });
    try {
      ed.options.wrap = true;
      eq(ed.editable.getAttribute('dir'), 'rtl');
      const html = ed.getHTML();
      ok(html.startsWith('<div class="ted-content" dir="rtl"'), html.slice(0, 60));
      eq(getComputedStyle(ed.toolbar.el).direction, 'ltr', 'шапка слева направо');
      const ed2 = make('', {}, { width: 1000 });
      ed2.setHTML(html);
      eq(ed2.editable.getAttribute('dir'), 'rtl', 'открылась справа налево');
      ed2.destroy();
    } finally { ed.destroy(); }
  });
  test('очистка: dir только auto / rtl / ltr (JS; PHP — тот же вектор в security-vectors.json)', () => {
    const out = Ted.clean('<p dir="rtl">а</p><p dir="javascript:x">б</p><p dir="auto">в</p><p dir="ltr ">г</p>');
    ok(/<p dir="rtl">а<\/p>/.test(out) && /<p>б<\/p>/.test(out) && /<p dir="auto">в<\/p>/.test(out) && /<p>г<\/p>/.test(out), out);
  });
  test('IME: Enter подтверждения иероглифа (keyCode 229) не делит абзац; во время набора порядок не наводится', async () => {
    const ed = make('<p>中文</p>', {}, { width: 1000 });
    try {
      const p = ed.editable.querySelector('p');
      ed.editable.focus();
      const r = document.createRange(); r.setStart(p.firstChild, 2); r.collapse(true);
      getSelection().removeAllRanges(); getSelection().addRange(r);
      const ev = new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true });
      ed.editable.dispatchEvent(ev);
      ok(!ev.defaultPrevented, 'Enter отдан IME');
      eq(ed.editable.children.length, 1, 'абзац не разделён');
      ed.editable.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      ok(ed.composing, 'идёт набор');
      const before = ed.lastHTML;
      p.appendChild(document.createTextNode('字'));
      ed.editable.dispatchEvent(new InputEvent('input', { inputType: 'insertCompositionText', data: '字', bubbles: true }));
      eq(ed.lastHTML, before, 'во время набора изменение не записано');
      ed.editable.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '字' }));
      await wait(10);
      ed.flush();
      ok(!ed.composing && /中文字/.test(ed.lastHTML), 'после набора — записано: ' + ed.lastHTML);
    } finally { ed.destroy(); }
  });
});
