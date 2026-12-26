// Редактор внутри прокручиваемого окна (админка, Team): всё, что двигает прокрутку, двигает окно, а не страницу (заказчик 26.12)
import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';
import { makeIframeBlock } from '../../blocks/iframe/iframe.js';
import { makeEmbedBlock } from '../../blocks/embed/embed.js';
import { makeProductBlock } from '../../blocks/product/product.js';

const text = (n) => Array.from({ length: n }, (x, i) => `<p>абзац ${i}</p>`).join('');

async function inWindow(html, run) {
  const ed = make(html, { previewMode: false, fullscreen: true }, { width: 800 });
  const wrap = ed.ui.closest('[style*="position:relative"], [style*="position: relative"]');
  const back = wrap.parentElement;
  const body = document.createElement('div');
  body.style.cssText = 'height:420px;overflow-y:auto;padding:32px';
  const shell = document.createElement('div');
  shell.style.cssText = 'position:fixed;inset:0;z-index:1050;background:#fff;padding:80px 40px';
  shell.append(body);
  document.body.append(shell);
  body.append(wrap);
  document.documentElement.classList.add('modal-open');
  const pageY = window.scrollY;
  try {
    await wait(30);
    await run(ed, body);
    eq(window.scrollY, pageY, 'страница под окном не сдвинулась');
  } finally {
    document.documentElement.classList.remove('modal-open');
    back.append(wrap);
    shell.remove();
    ed.destroy();
  }
}

const caret = (ed, p) => {
  ed.editable.focus({ preventScroll: true });
  const r = document.createRange();
  r.setStart(p.firstChild, 1);
  r.collapse(true);
  getSelection().removeAllRanges();
  getSelection().addRange(r);
};
const visible = (ed, body, p, why) => {
  const r = p.getBoundingClientRect();
  ok(r.top >= ed.toolbar.el.getBoundingClientRect().bottom - 1, `${why}: не под шапкой`);
  ok(r.bottom <= body.getBoundingClientRect().bottom + 1, `${why}: не за нижним краем окна`);
};

group('Редактор в окне: курсор, перетаскивание, меню у края (заказчик 26.12)', () => {
  test('курсор ушёл за низ или под шапку — прокручивается окно', async () => {
    await inWindow(text(60), async (ed, body) => {
      ed.scrollFollow = (dy) => { const sb = ed.scrollBox(); sb.to(sb.y + dy); };   // без плавности: в браузере без окна кадры не идут
      const kids = [...ed.editable.children];
      body.scrollTop = 0;
      const low = kids.find((p) => p.getBoundingClientRect().top > body.getBoundingClientRect().bottom + 10);
      ok(low.getBoundingClientRect().bottom < window.innerHeight, 'абзац на экране, но уже за окном');
      caret(ed, low);
      body.scrollTop = 0;
      ed.revealCaret();
      ok(body.scrollTop > 0, 'окно прокрутилось');
      visible(ed, body, low, 'вниз');
      const high = kids[8];
      caret(ed, high);
      body.scrollTop = 900;
      ed.revealCaret();
      visible(ed, body, high, 'вверх');
    });
  });

  test('блок тянут к краю окна — окно прокручивается, блок остаётся под курсором', async () => {
    await inWindow(text(60), async (ed, body) => {
      const box = body.getBoundingClientRect();
      const p = [...ed.editable.children].find((x) => x.getBoundingClientRect().top > box.top + 150);
      const y = p.getBoundingClientRect().top + 5;
      const x = p.getBoundingClientRect().left + 5;
      ed.handle.startDrag(p, y, null, x);
      const move = (clientY) => ed.handle.onDrag(new PointerEvent('pointermove', { clientX: x, clientY }));
      move(box.bottom - 20);
      const first = body.scrollTop;
      ok(first > 0, `низ окна: прокрутка ${first}`);
      for (let i = 0; i < 10; i++) move(box.bottom - 20);
      ok(body.scrollTop > first, 'едет дальше');
      move(box.bottom - 100);
      ok(Math.abs(p.getBoundingClientRect().top + 5 - (box.bottom - 100)) <= 13, 'блок под курсором');
      const before = body.scrollTop;
      move(box.top + 20);
      ok(body.scrollTop < before, 'верх окна: едет вверх');
      ed.handle.endDrag(true);
      await wait(300);
    });
  });

  for (const [name, css, limit] of [
    ['рамка overflow: clip растёт с редактором', 'overflow:clip', () => window.innerHeight],
    ['невысокое окно растёт до max-height', 'overflow-y:auto;max-height:500px;padding:32px;box-sizing:border-box', (b) => b.getBoundingClientRect().top + 500],
    ['окно, которому расти некуда', 'overflow-y:auto;height:420px;padding:32px;box-sizing:border-box', (b) => b.getBoundingClientRect().top + 420],
  ]) test(`«Все блоки» при коротком тексте: ${name}`, async () => {
    await inWindow('<p>текст</p>', async (ed, body) => {
      body.style.cssText = css;
      await wait(30);
      ed.toolbar.allBlocksBtn.click();
      await wait(400);
      const p = ed.blockMenu.picker;
      p.panel.getAnimations().forEach((a) => a.finish());
      const r = p.panel.getBoundingClientRect();
      const room = Math.min(limit(body), window.innerHeight) - ed.toolbar.el.getBoundingClientRect().bottom - 24;
      const want = Math.min(room, p.panel.offsetHeight - p.scroll.offsetHeight + 420);
      ok(r.height >= want - 2, `высота ${Math.round(r.height)}, могла быть ${Math.round(want)}`);
      ok(r.bottom <= Math.min(limit(body), window.innerHeight), 'не ниже предела');
      ed.blockMenu.closePicker();
      await wait(150);
    });
  });

  test('«Все блоки» не выходят за низ редактора: поля окна под ним не накрыты, шапка открыта', async () => {
    await inWindow('<p>текст</p>', async (ed, body) => {
      const fields = document.createElement('div');
      fields.style.cssText = 'height:700px';
      body.append(fields);
      const grown = () => ed.ui.getAnimations().forEach((a) => a.finish());
      for (const start of [0, 60, 200]) {
        body.scrollTop = start;
        await wait(30);
        ed.toolbar.allBlocksBtn.click();
        await wait(60);
        grown();
        await wait(60);
        const panel = ed.blockMenu.picker.panel;
        panel.getAnimations().forEach((a) => a.finish());
        for (const by of [0, 80, 250]) {
          body.scrollTop = start + by;
          body.dispatchEvent(new Event('scroll'));
          await wait(30);
          grown();
          const r = panel.getBoundingClientRect();
          const bar = ed.toolbar.el.getBoundingClientRect();
          const where = `открыты при ${start}, прокрутка ${by}`;
          ok(r.bottom <= ed.ui.getBoundingClientRect().bottom, `${where}: вышли за редактор на ${Math.round(r.bottom - ed.ui.getBoundingClientRect().bottom)}`);
          ok(r.bottom <= fields.getBoundingClientRect().top, `${where}: накрыли поля`);
          eq(Math.round(r.top - bar.bottom), 8, `${where}: под шапкой`);
          if (!by) ok(r.bottom <= body.getBoundingClientRect().bottom, `${where}: целиком в окне`);
        }
        ed.blockMenu.closePicker();
        await wait(150);
        eq(ed.ui.style.getPropertyValue('--ted-dock-hold'), '', 'после закрытия ничего не держит');
        grown();
      }
    });
  });

  for (const mode of ['edit', 'view']) test(`полоска «Содержания» под шапкой в окне с transform и без — ${mode}`, async () => {
    const toc = '<nav class="ted-toc"><p class="ted-toc__title">Содержание</p><ol><li><a href="#a">Глава</a></li></ol></nav>';
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (f) => setTimeout(f, 0);   // в браузере без окна кадры не идут
    try { await inWindow(toc + text(80), async (ed, body) => {
      const wrap = body.firstElementChild;
      if (mode === 'view') { ed.setMode('view'); await wait(80); }
      for (const css of ['', 'translate(0,0)']) {
        wrap.style.transform = css;
        for (const y of [500, 1100, 700]) {
          body.scrollTop = y;
          body.dispatchEvent(new Event('scroll'));
          if (mode === 'edit') for (const u of ed.blockUis) u.updateProgress?.();
          else window.dispatchEvent(new Event('resize'));
          await wait(80);
          const p = [...ed.ui.querySelectorAll('.ted-toc__progress')].find((x) => x.offsetWidth);
          const r = p.getBoundingClientRect();
          const host = p.closest('.ted-toc').getBoundingClientRect();
          const where = `${css || 'без transform'}, прокрутка ${y}`;
          eq(Math.round(r.top - ed.toolbar.el.getBoundingClientRect().bottom), 8, `${where}: под шапкой`);
          ok(Math.abs(r.left - host.left) <= 1, `${where}: по ширине блока`);
        }
      }
    }); } finally { window.requestAnimationFrame = raf; }
  });

  test('окно блока открылось выше видимого, под шапкой — окно админки подкручивается к его началу', async () => {
    await inWindow(text(60), async (ed, body) => {
      const calls = [];
      body.scrollBy = (o) => { calls.push(o.top); body.scrollTop += o.top; };
      const p = ed.editable.children[6];
      body.scrollTop = 600;
      ok(p.getBoundingClientRect().bottom < ed.toolbar.el.getBoundingClientRect().bottom, 'блок не виден');
      ed.handle.openMenu(p, ed.handle.ctrlGrip);
      ed.popover.anchor = p;
      ed.popover.place();
      await wait(200);
      ok(calls.length === 1 && calls[0] < 0, `подкрутка вверх: ${calls}`);
      ok(ed.popover.el.getBoundingClientRect().top >= ed.toolbar.el.getBoundingClientRect().bottom, 'начало окна видно');
      ed.popover.close();
      delete body.scrollBy;
    });
  });

  for (const [type, field] of [['embed', '.ted-ui-media__url'], ['iframe', '.ted-ui-media__url'], ['product', '.ted-ui-prodfield']]) test(`пустой блок удалили и вернули отменой: поле на месте, кнопка блока не слово статьи — ${type}`, async () => {
    const ed = make('<p>один два</p>', { previewMode: false });
    try {
      const node = (type === 'iframe' ? makeIframeBlock(document) : type === 'embed' ? makeEmbedBlock(document) : makeProductBlock(document));
      ed.editable.append(node);
      ed.afterChange({ immediate: true });
      ed.history.commit();
      ok(node.querySelector(field), 'поле до удаления');
      eq(ed.getStats().words, 2, 'слова — только текст статьи');
      eq(ed.getStats().blocks, 1, 'пустой блок не считается');
      ed.handle.remove(node);
      await wait(250);
      ed.history.undo();
      const back = ed.editable.querySelector(node.tagName.toLowerCase() + '.' + node.classList[0]);
      ok(back, 'блок вернулся');
      ok(back.hasAttribute('data-tedui-empty'), 'снова пустой');
      ok(back.querySelector(field), 'поле на месте');
    } finally { ed.destroy(); }
  });

  test('меню последнего блока: редактор ещё растёт — прокрутка доводится до конца', async () => {
    await inWindow(text(30), async (ed, body) => {
      const calls = [];
      body.scrollBy = (o) => { calls.push(o.top); body.scrollTop += o.top; };
      ed.ui.style.transition = 'none';
      body.scrollTop = 1e6;
      const p = ed.editable.lastElementChild;
      const cap = document.createElement('style');   // рост ещё не начался: высота прежняя
      cap.textContent = '.ted-ui { min-height: 0 !important; }';
      document.head.append(cap);
      ed.handle.openMenu(p, ed.handle.ctrlGrip);
      await wait(200);
      cap.remove();
      await wait(350);
      ok(ed.popover.el.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom, 'меню целиком видно');
      ed.popover.close();
      delete body.scrollBy;
    });
  });

  test('меню блока внизу окна — окно подкручивается к нему', async () => {
    await inWindow(text(60), async (ed, body) => {
      const calls = [];
      body.scrollBy = (o) => { calls.push(o.top); body.scrollTop += o.top; };
      const low = [...ed.editable.children].filter((p) => p.getBoundingClientRect().bottom < body.getBoundingClientRect().bottom).pop();
      ed.handle.openMenu(low, ed.handle.ctrlGrip);
      await wait(200);
      eq(calls.length, 1, 'подкрутка окна');
      ok(ed.popover.el.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom, 'меню целиком видно');
      ed.popover.close();
      delete body.scrollBy;
    });
  });
});
