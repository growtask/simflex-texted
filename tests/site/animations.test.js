import { group, test, eq, ok } from '../harness.js';
import { make } from '../helpers.js';

group("Анимации аккордеона, вкладок и содержания", () => {
  const site = (html) => {
    const box = document.createElement('div');
    box.className = 'ted-content';
    box.style.width = '800px';
    box.innerHTML = html;
    document.body.appendChild(box);
    globalThis.TedContent?.mount?.(box);
    return box;
  };
  test('токены движения сайта: --ted-motion-fast/base/slow и кривые', () => {
    const box = site('<p>x</p>');
    const cs = getComputedStyle(box);
    eq(['--ted-motion-fast', '--ted-motion-base', '--ted-motion-slow'].map((v) => cs.getPropertyValue(v).trim()).join(' '), '120ms 180ms 240ms');
    ok(cs.getPropertyValue('--ted-ease-out').includes('cubic-bezier'), 'ease-out');
    box.remove();
  });
  test('вкладки: одно подчёркивание переезжает к выбранной вкладке; первая установка — без движения', () => {
    ok(globalThis.TedContent?.mount, 'content.js подключён');
    const box = site('<div class="ted-tabs"><div class="ted-tabs__panel"><p class="ted-tabs__title">Один</p><div class="ted-tabs__body"><p>1</p></div></div><div class="ted-tabs__panel"><p class="ted-tabs__title">Второй длиннее</p><div class="ted-tabs__body"><p>2</p></div></div></div>');
    try {
      const bar = box.querySelector('.ted-tabs__bar');
      const ink = bar.querySelector(':scope > .ted-tabs__ink');
      const btn = [...bar.querySelectorAll('.ted-tabs__tab')];
      ok(ink && ink.getAttribute('aria-hidden') === 'true', 'полоса есть');
      ok(!bar.hasAttribute('data-ted-glide'), 'при открытии не едет');
      eq(ink.style.getPropertyValue('--ted-ink-w'), String(btn[0].offsetWidth), 'ширина первой');
      eq(getComputedStyle(btn[0]).borderBottomColor, 'rgba(0, 0, 0, 0)', 'своё подчёркивание активной скрыто под полосой');
      btn[1].click();
      ok(bar.hasAttribute('data-ted-glide'), 'едет');
      eq(ink.style.getPropertyValue('--ted-ink-x'), btn[1].offsetLeft + 'px', 'к второй');
      ok(/transform/.test(getComputedStyle(ink).transitionProperty), 'переход по transform');
      ok(/^(linear|cubic-bezier)/.test(bar.style.getPropertyValue('--ted-ease-spring')), 'пружина');
      eq(getComputedStyle(ink).backgroundColor, 'rgb(25, 117, 247)', 'цвет активной (main/color1/main)');
    } finally { box.remove(); }
  });
  test('аккордеон на сайте: ответ проявляется со сдвигом; в редакторе — своё раскрытие без прозрачности', () => {
    const html = '<div class="ted-accordion"><details class="ted-accordion__item"><summary class="ted-accordion__q">Вопрос</summary><div class="ted-accordion__body"><p>Ответ</p></div></details></div>';
    const box = site(html);
    try {
      const body = box.querySelector('.ted-accordion__body');
      eq(getComputedStyle(body).opacity, '0', 'закрыт — ответ прозрачный');
      ok(/opacity/.test(getComputedStyle(body).transitionProperty), 'переход прозрачности');
      box.querySelector('details').open = true;
      ok(/240ms|0\.24s/.test(getComputedStyle(body).transitionDuration), 'открытие — slow: ' + getComputedStyle(body).transitionDuration);
    } finally { box.remove(); }
    const ed = make(html + '<p>x</p>', {}, { width: 1000 });
    eq(getComputedStyle(ed.editable.querySelector('.ted-accordion__body')).opacity, '1', 'в редакторе без прозрачности');
    ed.destroy();
  });
});
