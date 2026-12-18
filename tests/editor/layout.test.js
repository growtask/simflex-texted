import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

function placeCaretAt(ed, el) {
  ed.focus();
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(true);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  ed.updateState();
}

group("Положение меню блока и переход к краям статьи", () => {
  test('«Отправить в начало» и «Отправить в конец»: блок встаёт первым / последним, Undo возвращает; у крайнего блока пункта нет', () => {
    const ed = make('<p>один</p><p>два</p><p>три</p>', {}, { width: 1000 });
    const texts = () => [...ed.editable.children].map((e) => e.textContent).join(',');
    const two = ed.editable.children[1];
    ed.handle.openMenu(two, ed.handle.ctrlGrip);
    const item = (v) => ed.popover.el.querySelector(`[data-value="${v}"]`) || [...ed.popover.el.querySelectorAll('.ted-ui-item')].find((x) => x.textContent.includes(v === 'to-top' ? 'в начало' : 'в конец'));
    ok(item('to-top') && item('to-bottom'), 'оба пункта');
    item('to-top').click();
    eq(texts(), 'два,один,три');
    ed.history.undo();
    eq(texts(), 'один,два,три', 'Undo');
    ed.handle.moveToEdge(ed.editable.children[0], 'end');
    eq(texts(), 'два,три,один');
    ed.handle.openMenu(ed.editable.children[0], ed.handle.ctrlGrip);
    ok(!item('to-top') && item('to-bottom'), 'у первого — только «в конец»');
    ed.popover.close();
    ed.destroy();
  });
  test('меню блока — одинаково у всех блоков: уголок на 8 ниже подложки (16 от блока), левый край — по подложке', async () => {
    const ed = make('<p>абзац</p><pre><code>код</code></pre><hr><blockquote class="ted-callout"><p>в</p></blockquote><p>x</p>', {}, { width: 1000 });
    const out = [];
    for (const b of [...ed.editable.children].slice(0, 4)) {
      ed.handle.openMenu(b, ed.handle.ctrlGrip);
      document.getAnimations().forEach((x) => x.finish());
      ed.popover.place();
      const br = b.getBoundingClientRect();
      const pr = ed.popover.el.getBoundingClientRect();
      out.push(`${b.tagName}:${Math.round(pr.top - br.bottom)}/${Math.round(pr.left - br.left)}`);
      ed.popover.close();
      await wait(120);
    }
    eq(out.join(' '), 'P:16/-8 PRE:16/-8 HR:16/-8 BLOCKQUOTE:16/-8');
    ed.destroy();
  });
  test('светлая тема: стрелка окна видна целиком (8 × 4 над окном)', () => {
    const ed = make('<p>абзац</p><p>x</p>', {}, { width: 1000 });
    ed.handle.openMenu(ed.editable.firstElementChild, ed.handle.ctrlGrip);
    const corner = ed.popover.el.querySelector('.ted-ui-pop__corner');
    const clip = getComputedStyle(corner, '::after').clipPath;
    ok(/M\s*0\s*6\s*V\s*4/.test(clip) || clip.includes('0.444'), 'уголок целиком: ' + clip);
    ed.popover.close();
    ed.destroy();
  });
  test('в редакторе один аудиоплеер, даже если на странице подключён скрипт сайта', () => {
    const ed = make('<figure class="ted-media ted-media--audio"><audio src="/uf/audio/a.mp3" controls title="a"></audio></figure><p>x</p>', {}, { width: 1000 });
    for (const a of ed.ui.querySelectorAll('audio')) { a.muted = true; a.pause(); }
    ok(globalThis.TedContent?.mount, 'content.js подключён');
    globalThis.TedContent.mount();
    eq(ed.editable.querySelectorAll('.ted-audio').length, 1, 'один плеер');
    ok(!ed.editable.querySelector('[data-ted-player]'), 'плеер сайта в редактор не попал');
    ed.destroy();
  });
});

group("Изменение ширины окна", () => {
  test('скрытые кнопки пункта и таблицы не раздвигают страницу: при смене ширины окна уходят к левому краю колонки', () => {
    const ed = make('<ol class="ted-steps"><li><strong>Шаг</strong><br>a</li><li><strong>Шаг</strong><br>b</li></ol><p>x</p>', {}, { width: 1000 });
    try {
      const ctl = ed.ui.querySelector('.ted-ui-itemctl');
      ok(ctl, 'кнопки пункта есть');
      ctl.classList.remove('is-visible');
      ctl.style.left = '5000px';   // место, посчитанное на широком окне
      const controls = ed.ui.querySelector('.ted-ui-controls');
      controls.classList.remove('is-visible');
      controls.style.left = '5000px';   // панель блока — так же
      window.dispatchEvent(new Event('resize'));
      eq(ctl.style.left, '0px');
      eq(controls.style.left, '0px', 'панель блока');
    } finally {
      ed.destroy();
    }
  });
});

group("Удаление блока и шапка просмотра", () => {
  test('нажатие на корзину блока не закрывает окно блока заранее (страница не сдвигается под курсором); щелчок удаляет блок и закрывает окно', async () => {
    const ed = make('<p>первый</p><p>второй</p>', {}, { width: 1000 });
    try {
      const block = ed.editable.lastElementChild;
      placeCaretAt(ed, block);
      ed.handle.setFocused(block);
      ed.popover.openUnder([document.createTextNode('окно блока')], block, {});
      ok(ed.popover.isOpen, 'окно открыто');
      const trash = ed.handle.ctrlTrash;
      trash.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      trash.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      ok(ed.popover.isOpen, 'по нажатию на корзину окно не закрылось');
      trash.click();
      await wait(0);
      ok(!block.isConnected, 'блок удалён');
      ok(!ed.popover.isOpen, 'окно закрыто вместе с блоком');
    } finally {
      ed.destroy();
    }
  });

  test('шапка просмотра: сводка и «Редактировать» по краям колонки текста (1000 / 768 / 414)', async () => {
    for (const width of [1000, 768, 414]) {
      const ed = make('<p>текст</p>', { preview: 'inline' }, { width });
      try {
        ed.setMode('view');
        await wait(50);
        // смена режима сворачивает кнопки панели анимацией; в тестовом браузере без окна она не идёт — завершаем сразу
        for (const a of ed.ui.getAnimations({ subtree: true })) a.finish();
        await wait(0);
        const tb = ed.ui.querySelector('.ted-ui-toolbar');
        const stats = tb.querySelector('.ted-ui-stats').getBoundingClientRect();
        const col = ed.ui.querySelector('.ted-ui-view .ted-ui-column').getBoundingClientRect();
        const btn = [...tb.querySelectorAll('button')].filter((b) => b.offsetParent).pop().getBoundingClientRect();
        ok(Math.abs(stats.left - col.left) <= 1, `${width}: сводка у левого края колонки (${stats.left} / ${col.left}; панель ${tb.getBoundingClientRect().left}…${tb.getBoundingClientRect().width}, поля ${getComputedStyle(tb).paddingLeft}, ui ${ed.ui.getBoundingClientRect().width}, кнопок ${tb.querySelectorAll('button').length})`);
        ok(Math.abs(btn.right - col.right) <= 1, `${width}: кнопка у правого края колонки (${btn.right} / ${col.right})`);
      } finally {
        ed.destroy();
      }
    }
  });

  test('просмотр: у последнего блока не снимаются ни поле, ни отступ — «Открыть» карточки ссылки не прилипает к рамке (заказчик 01.12)', async () => {
    const card = '<div class="ted-embed"><div class="ted-embed__head"><span class="ted-embed__avatar">КР</span><span class="ted-embed__who"><span class="ted-embed__name">Статья</span></span></div><p class="ted-embed__text">Описание</p><div class="ted-embed__foot"><a class="ted-embed__open" href="/wiki/1">Открыть</a></div></div>';
    const ed = make('<p>текст</p>' + card, { preview: 'inline' }, { width: 1000 });
    try {
      ed.setMode('view');
      await wait(50);
      const e = ed.ui.querySelector('.ted-ui-view .ted-content > .ted-embed');
      ok(e && e === e.parentElement.lastElementChild, 'карточка — последний блок просмотра');
      eq(getComputedStyle(e).paddingBottom, getComputedStyle(e).paddingTop, 'поле снизу как сверху');
      eq(getComputedStyle(e).marginBottom, getComputedStyle(ed.ui.querySelector('.ted-ui-view .ted-content > p')).marginBottom, 'отступ снизу как у других блоков: в просмотре отступы не снимаются');
      const gap = e.getBoundingClientRect().bottom - e.querySelector('.ted-embed__open').getBoundingClientRect().bottom;
      ok(gap >= 16, `от «Открыть» до рамки ${gap} px`);
    } finally {
      ed.destroy();
    }
  });

  test('меню «/» — состояния Tabs/main soft: выбранный — active, нажатие мышью — press со своим цветом текста (заказчик 02.12)', async () => {
    for (const theme of ['light', 'dark']) {
      const ed = make('<p>/</p>', { theme }, { width: 1000 });
      try {
        const p = ed.editable.querySelector('p');
        ed.blockMenu.openAtSlash(p.firstChild, 0);
        await wait(20);
        const it = document.querySelector('.ted-ui-menu__list .ted-ui-item.is-active');
        ok(it, `${theme}: есть выбранный пункт`);
        const ui = getComputedStyle(ed.ui), cs = getComputedStyle(it);
        const rgb = (v) => { const d = document.createElement('i'); d.style.color = v; ed.ui.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
        eq(cs.backgroundColor, rgb(ui.getPropertyValue('--ui-press')), `${theme}: фон выбранного — active`);
        eq(cs.color, rgb(ui.getPropertyValue('--ui-active-text')), `${theme}: текст выбранного — active`);
        ok(rgb(ui.getPropertyValue('--ui-press-text')) !== rgb(ui.getPropertyValue('--ui-active-text')), `${theme}: нажатие отличается от выбранного цветом текста`);
        const rules = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } });
        ok(rules.some((r) => r.selectorText && /ted-ui-menu__list \.ted-ui-item:is\(:active/.test(r.selectorText) && /--ui-press-text/.test(r.cssText)), 'правило нажатия мышью в меню есть');
        ed.blockMenu.close?.();
      } finally {
        ed.destroy();
      }
    }
  });
});

group("Прокрутка к месту правки", () => {
test('набор у края: несколько запросов прокрутки подряд — одна плавная анимация с общей целью, без рывков (заказчик 27.11)', () => {    const ed = make('<p>текст</p>', {}, { width: 1000 });    const pad = document.createElement('div'); pad.style.height = (window.innerHeight * 3) + 'px'; document.body.appendChild(pad);    try {      window.scrollTo(0, 0);      ed.scrollFollow(40);      const first = ed.follow;      ok(first, 'анимация запущена');      ed.scrollFollow(80);      ok(ed.follow === first, 'второй запрос не запускает новую анимацию');      eq(Math.round(ed.follow.target), 80, 'цель обновлена от текущего положения');      ed.stopFollow();      ok(!ed.follow, 'остановка');    } finally {      pad.remove();      window.scrollTo(0, 0);      ed.destroy();    }  });
  test('курсор в блоке за нижним краем окна — редактор прокручивает к нему; в видимом блоке — не трогает', () => {
    const ed = make('<p>верх</p>' + '<p>строка</p>'.repeat(3) + '<p>низ</p>', {}, { width: 1000 });
    const calls = [];
    try {
      ed.scrollFollow = (dy) => calls.push(dy);
      const spacer = ed.editable.children[1];
      spacer.style.height = (window.innerHeight * 2) + 'px';   // низ статьи — далеко за краем окна
      const last = ed.editable.lastElementChild;
      ed.focus();
      const r = document.createRange(); r.setStart(last.firstChild, 2); r.collapse(true);
      getSelection().removeAllRanges(); getSelection().addRange(r);
      ed.revealCaret();
      ok(calls.length === 1 && calls[0] > 0, 'прокрутка вниз к курсору: ' + calls.join(','));
      calls.length = 0;
      last.scrollIntoView({ block: 'center' });
      ed.revealCaret();
      eq(calls.length, 0, 'курсор виден — экран не двигается');
    } finally {
      ed.destroy();
    }
  });

  test('новый блок у нижнего края (курсор в его первой строке виден) — экран показывает блок целиком (заказчик 27.11)', () => {
    const ed = make('<p>верх</p><p>строка</p><p>низ</p>', {}, { width: 1000 });
    const calls = [];
    try {
      ed.scrollFollow = (dy) => calls.push(dy);
      ed.focus();
      const low = ed.editable.lastElementChild;
      // строка «низ» — у нижнего края окна, курсор в ней виден
      ed.editable.children[1].style.height = Math.max(0, window.innerHeight - 160 - ed.editable.children[1].getBoundingClientRect().top) + 'px';
      const r = document.createRange(); r.setStart(low.firstChild, 3); r.collapse(true);
      getSelection().removeAllRanges(); getSelection().addRange(r);
      ed.revealCaret();   // запомнили блоки
      calls.length = 0;
      const block = document.createElement('div');
      block.className = 'ted-callout';
      block.style.height = '240px';
      const p = document.createElement('p'); p.textContent = 'заголовок'; block.appendChild(p);
      low.after(block);
      const r2 = document.createRange(); r2.setStart(p.firstChild, 0); r2.collapse(true);
      getSelection().removeAllRanges(); getSelection().addRange(r2);
      const bottom = block.getBoundingClientRect().bottom;
      ed.revealCaret();
      ok(calls.length === 1 && Math.abs(calls[0] - (bottom - (window.innerHeight - 72))) < 2, 'прокрутка до низа нового блока: ' + calls.join(','));
      calls.length = 0;
      ed.revealCaret();
      eq(calls.length, 0, 'блок уже не новый — повторно не двигаем');
    } finally {
      ed.destroy();
    }
  });
  test('редактор во всплывающем окне с transform (Bootstrap-модалка старой админки): меню шапки и подсказка — под кнопкой, при прокрутке окна не уезжают (заказчик 18.12)', async () => {
    const ed = make('<p>текст</p>'.repeat(60), { previewMode: false }, { width: 900 });
    const wrap = ed.ui.closest('[style*="position:relative"], [style*="position: relative"]');
    const back = wrap.parentElement;
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;overflow-y:auto;z-index:1000;background:#fff';
    const dialog = document.createElement('div');
    dialog.style.cssText = 'width:900px;margin:30px auto;transform:translate(0,0)';
    modal.appendChild(dialog);
    document.body.appendChild(modal);
    dialog.appendChild(wrap);
    try {
      await wait(50);
      modal.scrollTop = 400;
      await wait(50);
      const btn = ed.ui.querySelector('.ted-ui-toolbar button[data-act="style"]');
      btn.click();
      await wait(300);   // анимация появления меню (0,16 с) сдвигает его на 4 px
      const pop = ed.popover.el;
      const b = btn.getBoundingClientRect(), p = pop.getBoundingClientRect();
      // место — по стилю: в тестовом браузере анимация появления стоит на первом кадре (сдвиг −4, масштаб 0,98)
      ok(Math.abs(parseFloat(pop.style.top) - (b.bottom + 4)) <= 1 && pop.parentElement.classList.contains('ted-ui-portal'), `меню под кнопкой: ${pop.style.top} / ${b.bottom}`);
      ok(p.left < b.right && p.right > b.left, `меню у кнопки по горизонтали: ${p.left}…${p.right} / ${b.left}…${b.right}`);
      modal.scrollTop = 700;
      const p2 = pop.getBoundingClientRect(), b2 = btn.getBoundingClientRect();
      eq(Math.round(p2.top), Math.round(p.top), 'прокрутка окна: меню на месте сразу, без догоняния');
      eq(Math.round(b2.bottom), Math.round(b.bottom), 'шапка тоже на месте');
      ed.popover.close();
      ed.tooltip.show(btn);
      const tl = parseFloat(ed.tooltip.el.style.left), tt = parseFloat(ed.tooltip.el.style.top), tw = ed.tooltip.el.offsetWidth;
      const tr = ed.tooltip.el.getBoundingClientRect();
      ok(Math.abs(tt - (b2.bottom + 4)) <= 1 && Math.abs(tl + tw / 2 - (b2.left + b2.right) / 2) <= 1 && Math.abs(tr.left - tl) <= 1, `подсказка под кнопкой: ${tl}, ${tt}, на экране ${tr.left}`);
      ed.tooltip.hide();
    } finally {
      back.appendChild(wrap);
      modal.remove();
      ed.destroy();
    }
  });
});
