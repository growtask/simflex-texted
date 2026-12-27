// Лист снизу: на телефоне так открываются все меню и окна редактора (заказчик 27.12) — как окна Team
// (UI-kit Modal, modal_view_mobile, макет 5116:15354): затемнение, во всю ширину, шапка с названием и крестиком.

import { expandedBox } from '../core/fullscreen.js';

/** Телефон — по ширине экрана, а не редактора: узкий редактор на компьютере открывает обычные меню. Порог — как в Team. */
export const PHONE = '(max-width: 600px)';
export const isPhone = () => typeof matchMedia === 'function' && matchMedia(PHONE).matches;

/**
 * Предок, из-за которого position: fixed считается не от экрана (transform, filter, perspective, contain, will-change),
 * — самый внешний такой, или null. Так бывает, когда редактор во всплывающем окне админки: у Bootstrap-диалога transform
 * (заказчик 18.12: меню шапки в окне открывались не там и отставали при прокрутке окна).
 */
export function fixedTrap(node) {
  // редактор во весь экран: виден только он сам, и fixed внутри него считается от экрана — обёртка не нужна (и не была бы видна)
  if (expandedBox(node)) return null;
  let trap = null;
  for (let el = node && node.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.transform !== 'none' || cs.perspective !== 'none' || cs.filter !== 'none'
      || (cs.backdropFilter && cs.backdropFilter !== 'none')
      || /paint|layout|strict|content/.test(cs.contain || '') || /transform|perspective|filter/.test(cs.willChange || '')
      || (cs.containerType && cs.containerType !== 'normal')) trap = el;
  }
  return trap;
}

/** Обёртка для меню вне такого предка: тот же класс и тема редактора (стили и цвета), сама без блока (display: contents). */
export function portalFor(host, trap) {
  let p = host.tedPortal;
  if (!p || !p.isConnected || p.parentElement !== trap.parentElement) {
    if (p) p.remove();
    p = document.createElement('div');
    trap.after(p);
    host.tedPortal = p;
  }
  p.className = `${host.className} ted-ui-portal`;
  for (const a of ['data-ted-theme', 'lang', 'dir']) {
    if (host.hasAttribute(a)) p.setAttribute(a, host.getAttribute(a)); else p.removeAttribute(a);
  }
  return p;
}

/**
 * Открыть панель листом. host — корень редактора, panel — содержимое (меню, окно, «Все блоки»), close — закрыть по нажатию мимо.
 * Возвращает { el, remove(done) }: remove уводит лист вниз и убирает его.
 */
export function openSheet(host, panel, close) {
  const el = document.createElement('div');
  el.className = 'ted-ui-sheet';
  const shade = document.createElement('div');
  shade.className = 'ted-ui-sheet__shade';
  // курсор остаётся в статье; нажатие мимо закрывает лист и не доходит до статьи и окна под ним
  shade.addEventListener('mousedown', (e) => e.preventDefault());
  shade.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  el.append(shade, panel);

  const trap = fixedTrap(host);
  (trap ? portalFor(host, trap) : host).appendChild(el);
  // старый браузер: контейнерный запрос самого редактора держит fixed внутри него — тогда лист рядом с редактором
  if (!trap && Math.abs(el.getBoundingClientRect().height - window.innerHeight) > 1 && host.parentElement) portalFor(host, host).appendChild(el);

  // клавиатура телефона закрывает низ экрана — лист стоит над ней
  const vv = window.visualViewport;
  const fit = () => {
    const height = vv ? vv.height : window.innerHeight;
    el.style.setProperty('--sheet-bottom', `${vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0}px`);
    el.style.setProperty('--sheet-height', `${Math.round(height)}px`);
  };
  fit();
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  // страница под листом не прокручивается
  const hold = (e) => {
    for (let n = e.target; n && n !== el; n = n.parentElement) {
      if (n.nodeType === 1 && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
    }
    if (e.cancelable) e.preventDefault();
  };
  el.addEventListener('touchmove', hold, { passive: false });
  el.addEventListener('wheel', hold, { passive: false });

  return {
    el,
    remove() {
      if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
      el.classList.add('is-closing');
      setTimeout(() => { el.style.pointerEvents = 'none'; }, 300);   // само нажатие мимо в статью не проходит, следующее — да
      setTimeout(() => el.remove(), 600);
    },
  };
}
