// Панели редактора и прокрутка (заказчик 26.12: «одни и те же косяки»): каждая панель в каждом режиме показа. Панель открыта —
// прокрутили: она у своей кнопки или блока, шапка всегда сверху, Esc закрывает только панель. Новая панель или новый режим —
// добавить строку в PANELS или MODES.
import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';

const still = (el) => el.getAnimations({ subtree: true }).forEach((a) => a.finish());   // в браузере без окна анимации стоят на первом кадре
const press = (el) => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) el.dispatchEvent(new (t.startsWith('p') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, button: 0, pointerId: 1 })); };
const button = (ed, act) => ed.ui.querySelector(`.ted-ui-toolbar [data-act="${act}"]`);
const popAfter = async (ed, el) => { press(el); await wait(20); return ed.popover.el; };

function caret(ed, p, offset = 1) {
  ed.focus();
  const r = document.createRange();
  r.setStart(p.firstChild, offset);
  r.collapse(true);
  getSelection().removeAllRanges();
  getSelection().addRange(r);
  ed.updateState();
}

/** Панель → как открыть и за что держится: 'bar' — за шапкой, 'block' — за блоком. */
const PANELS = {
  'Все блоки': ['bar', async (ed) => { press(button(ed, 'all')); await wait(20); return ed.blockMenu.picker?.panel; }],
  'стиль': ['bar', (ed) => popAfter(ed, button(ed, 'style'))],
  'выравнивание': ['bar', (ed) => popAfter(ed, button(ed, 'align'))],
  'цвет': ['bar', (ed) => popAfter(ed, button(ed, 'color'))],
  'медиа': ['bar', (ed) => popAfter(ed, button(ed, 'media'))],
  'ещё': ['bar', (ed) => popAfter(ed, button(ed, 'more'))],
  'помощь': ['bar', (ed) => popAfter(ed, button(ed, 'help'))],
  'ссылка': ['block', (ed) => popAfter(ed, button(ed, 'link'))],
  'меню блока': ['block', (ed) => popAfter(ed, ed.handle.ctrlGrip)],
  'превратить в': ['block', async (ed) => { const m = await popAfter(ed, ed.handle.ctrlGrip); still(m); press([...m.querySelectorAll('.ted-ui-item')].find((i) => /Превратить/.test(i.textContent))); await wait(20); return ed.subPopover.el || ed.popover.el; }],
  'меню «/»': ['block', async (ed, p) => { p.textContent = '/'; caret(ed, p); ed.blockMenu.openAtSlash(p.firstChild, 0); await wait(20); return ed.popover.el; }],
};

const box = (css, ...kids) => { const d = document.createElement('div'); d.style.cssText = css; d.append(...kids); return d; };
const FIXED = 'position:fixed;inset:0;z-index:1050;background:#fff;';
/** Режим показа: ставит редактор на место, возвращает прокрутку { get, set } и уборку. */
const MODES = {
  'страница': (ed, wrap) => {
    const shell = box('position:absolute;left:0;top:0;width:100%;z-index:1050;background:#fff;padding:120px 0 1500px');
    document.body.appendChild(shell);
    shell.appendChild(wrap);
    return { el: document.scrollingElement, shell };
  },
  'окно, прокручивается предок': (ed, wrap) => {
    const body = box('height:500px;overflow-y:auto;padding-top:60px', wrap);
    const shell = box(`${FIXED}padding:60px`, box('height:40px'), body);
    document.body.appendChild(shell);
    return { el: body, shell, modal: true };
  },
  'окно Bootstrap с transform': (ed, wrap) => {
    const shell = box(`${FIXED}overflow-y:auto`, box('width:900px;margin:30px auto;padding-top:60px;transform:translate(0,0)', wrap));
    document.body.appendChild(shell);
    return { el: shell, shell, modal: true };
  },
  'на всю вкладку': (ed, wrap) => {
    const m = MODES['окно Bootstrap с transform'](ed, wrap);
    ed.toolbar.expander.openTab();
    return { ...m, el: ed.ui };
  },
  'на весь экран': (ed, wrap) => {
    // настоящий полный экран требует нажатия человека: тот же код редактора, а место на экране — как у браузера (верхний слой)
    const m = MODES['окно, прокручивается предок'](ed, wrap);
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => ed.ui });
    ed.ui.style.cssText += ';position:fixed;inset:0;z-index:2000';
    document.dispatchEvent(new Event('fullscreenchange'));
    return { ...m, el: ed.ui, undo: () => { delete document.fullscreenElement; ed.ui.style.cssText = ''; document.dispatchEvent(new Event('fullscreenchange')); } };
  },
};

const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
const near = (a, b) => Math.abs(a - b) <= 1;

group('Панели и прокрутка: каждая панель в каждом режиме (заказчик 26.12)', () => {
  for (const [mode, put] of Object.entries(MODES)) {
    test(mode, async () => {
      const root = document.documentElement;
      const bad = [];
      const ed = make(Array.from({ length: 80 }, (x, i) => `<p>абзац ${i}</p>`).join(''), { previewMode: false, fullscreen: true }, { width: 900 });
      const wrap = ed.ui.closest('[style*="position:relative"], [style*="position: relative"]');
      const back = wrap.parentElement;
      const m = put(ed, wrap);
      if (m.modal) root.classList.add('modal-open');
      const bar = ed.ui.querySelector('.ted-ui-toolbar');
      try {
        for (const [name, [holds, open]] of Object.entries(PANELS)) {
          for (const start of [0, 500]) {
            const say = (why) => bad.push(`${name}, открыта при ${start}: ${why}`);
            m.el.scrollTop = start;
            await wait(0);
            const p = [...ed.editable.children].find((el) => el.getBoundingClientRect().top > bar.getBoundingClientRect().bottom + 150);
            const text = p.textContent;
            caret(ed, p);
            m.el.scrollTop = start;
            const panel = await open(ed, p);
            if (!panel) { say('не открылась'); continue; }
            still(panel);
            const seen = () => {
              const r = panel.getBoundingClientRect();
              const top = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + 20, window.innerHeight - 2));
              return panel.contains(top) ? '' : `не видна (${Math.round(r.top)}…${Math.round(r.bottom)}, сверху ${top && (top.className || top.tagName)})`;
            };
            const from = () => (holds === 'bar' ? bar.getBoundingClientRect().bottom : p.getBoundingClientRect().top);
            const gap = panel.getBoundingClientRect().top - from();
            if (seen()) say(`сразу ${seen()}`);
            // меню шапки — на 4 ниже своей кнопки (кнопка в шапке с полем 8), «Все блоки» — на 8 ниже самой шапки
            ed.tooltip.show(button(ed, 'help'));
            if (ed.tooltip.el.classList.contains('is-visible')) { say('подсказка шапки поверх панели'); ed.tooltip.hide(); }
            if (holds === 'bar' && (gap < (name === 'Все блоки' ? 0 : -9) || gap > 12)) say(`не под шапкой: ${gap}`);
            // прокрутка при открытой панели: немного, потом так, чтобы блок ушёл за шапку
            for (const by of [60, 400]) {
              m.el.scrollTop = start + by;
              m.el.dispatchEvent(new Event('scroll'));
              await wait(0);
              still(panel);
              if (!panel.isConnected || panel.classList.contains('is-closing')) { say(`закрылась от прокрутки на ${by}`); break; }
              const now = panel.getBoundingClientRect().top - from();
              if (!near(now, gap)) say(`после прокрутки на ${by} отстала на ${Math.round(now - gap)}`);
              // шапка прилипла вплотную к верху окна: над ней ничего не торчит (окно Team с полями, заказчик 26.12)
              if (by === 400 && m.el !== document.scrollingElement) {
                const strip = bar.getBoundingClientRect().top - m.el.getBoundingClientRect().top;
                if (Math.abs(strip) > 1) say(`над шапкой полоса ${Math.round(strip)}`);
              }
              // «Все блоки» целиком в видимой части: низ окна их не обрезает (окно Team, 26.12)
              if (name === 'Все блоки' && m.el !== document.scrollingElement) {
                const cut = panel.getBoundingClientRect().bottom - Math.min(m.el.getBoundingClientRect().bottom, window.innerHeight);
                if (cut > 0) say(`после прокрутки на ${by} низ обрезан на ${Math.round(cut)}`);
              }
              if (holds === 'bar' && seen()) say(`после прокрутки на ${by} ${seen()}`);
              const b = bar.getBoundingClientRect();
              for (const x of [b.left + 30, mid(b)[0], b.right - 30]) {
                const top = document.elementFromPoint(x, mid(b)[1]);
                if (!bar.contains(top)) { say(`после прокрутки на ${by} закрыла шапку: ${top && (top.className || top.tagName)}`); break; }
              }
            }
            // Esc: закрывается только панель, окно админки клавишу не получает
            let leaked = false;
            const spy = () => { leaked = true; };
            document.addEventListener('keydown', spy);
            const on = ed.toolbar.expander.on;
            for (let i = 0; i < 3 && (ed.popover.isOpen || ed.blockMenu.picker); i++) (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            document.removeEventListener('keydown', spy);
            if (ed.popover.isOpen || ed.blockMenu.picker) say('Esc не закрыл');
            if (leaked) say('Esc ушёл окну под редактором');
            if (ed.toolbar.expander.on !== on) say('Esc свернул и редактор');
            ed.popover.close();
            ed.blockMenu.closePicker();
            p.textContent = text;
            await wait(130);
          }
        }
      } finally {
        root.classList.remove('modal-open');
        m.undo?.();
        await ed.toolbar.expander.close();
        back.appendChild(wrap);
        m.shell.remove();
        ed.destroy();
        window.scrollTo(0, 0);
      }
      eq(bad.join('\n'), '', 'все панели на месте');
    });
  }

  test('чужое окно поверх редактора в окне: Esc — ему, меню редактора не закрывается', async () => {
    const ed = make('<p>текст</p>', { previewMode: false }, { width: 900 });
    const wrap = ed.ui.closest('[style*="position:relative"], [style*="position: relative"]');
    const back = wrap.parentElement;
    const m = MODES['окно, прокручивается предок'](ed, wrap);
    const over = box(`${FIXED}z-index:3000`);
    document.documentElement.classList.add('modal-open');
    document.body.appendChild(over);
    try {
      await popAfter(ed, button(ed, 'style'));
      const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      document.body.dispatchEvent(e);
      ok(!e.defaultPrevented && ed.popover.isOpen, 'клавиша — окну сверху');
      over.remove();
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      ok(!ed.popover.isOpen, 'окно сверху закрыли — клавиша снова у редактора');
    } finally {
      over.remove();
      document.documentElement.classList.remove('modal-open');
      back.appendChild(wrap);
      m.shell.remove();
      ed.destroy();
    }
  });
});
