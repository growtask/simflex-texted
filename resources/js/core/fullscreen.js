// Во весь экран (настройка fullscreen): редактор — в полноэкранный режим браузера. Если браузер не умеет (iPhone), не разрешил
// или молчит (встроенные браузеры программ), редактор занимает всю вкладку: верхний слой страницы (Popover API) — transform
// и overflow окна админки на него не действуют (заказчик 25.12).

const TAB = 'is-fulltab';
const WAIT = 1500;   // сколько ждём ответа браузера
let silent = false;   // браузер уже промолчал (встроенный в программу): дальше — сразу на всю вкладку

const real = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const canReal = (ui) => !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (ui.requestFullscreen || ui.webkitRequestFullscreen));
const canTab = (ui) => typeof ui.showPopover === 'function';

/** Развёрнутый редактор (во весь экран или на всю вкладку), в котором лежит узел, или null. */
export function expandedBox(node) {
  const full = real();
  if (full && full.contains(node)) return full;
  return (node && node.closest && node.closest(`.ted-ui.${TAB}`)) || null;
}

// рамка с overflow: hidden или clip растёт вместе с редактором и видимую часть не ограничивает — считаем только прокручиваемые окна
const isScroller = (el) => /auto|scroll/.test(getComputedStyle(el).overflowY);

/**
 * Сколько места от from (например, низа шапки) до низа экрана или окна, когда окно выросло до предела. Окно с коротким текстом
 * растёт вместе с редактором, поэтому его нынешний низ — не предел: примеряем высоту с запасом (кадр не рисуется).
 */
export function roomBelow(ui, from) {
  const boxes = [];
  if (!expandedBox(ui)) for (let el = ui.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) if (isScroller(el)) boxes.push(el);
  const measure = () => boxes.reduce((low, el) => Math.min(low, el.getBoundingClientRect().bottom), window.innerHeight) - Math.max(0, from());
  if (!boxes.length) return measure();
  const { minHeight, transition } = ui.style;
  ui.style.transition = 'none';
  ui.style.minHeight = `${ui.offsetHeight + 3000}px`;
  const room = measure();
  ui.style.minHeight = minHeight;
  void ui.offsetHeight;   // прежняя высота — без анимации от примерки
  ui.style.transition = transition;
  return room;
}

/**
 * Что прокручивает редактор: сам он, когда развёрнут; окно админки или другой прокручиваемый предок; null — страница.
 * Раньше предка не искали: в окне не работали прокрутка за курсором, у края при перетаскивании и к открытому меню (26.12).
 */
export function scrollParent(ui) {
  const box = expandedBox(ui);
  if (box) return box;
  for (let el = ui.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    if (el === document.body && getComputedStyle(document.documentElement).overflowY === 'visible') break;   // прокрутка body — это прокрутка страницы
    if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) return el;
  }
  return null;
}

/** Видимая по высоте часть экрана для редактора: экран, обрезанный окнами, в которых он лежит. */
export function visibleBand(ui) {
  let top = 0;
  let bottom = window.innerHeight;
  if (!expandedBox(ui)) {
    for (let el = ui.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (!isScroller(el)) continue;
      const r = el.getBoundingClientRect();
      top = Math.max(top, r.top);
      bottom = Math.min(bottom, r.bottom);
    }
  }
  return { top, bottom };
}

export const expandSupported = (ui) => canReal(ui) || canTab(ui);

function openTab(ui) {
  if (!canTab(ui) || !ui.isConnected || expandedBox(ui)) return false;
  ui.setAttribute('popover', 'manual');
  ui.classList.add(TAB);
  ui.showPopover();
  return true;
}

function closeTab(ui) {
  if (!ui.classList.contains(TAB)) return false;
  ui.classList.remove(TAB);
  if (ui.isConnected && ui.matches(':popover-open')) ui.hidePopover();
  ui.removeAttribute('popover');   // с атрибутом закрытый popover скрыт (display: none)
  return true;
}

/** Развернуть и свернуть редактор; onChange — после каждой смены. */
export class Expander {
  constructor(ui, onChange) {
    this.ui = ui;
    this.timer = 0;
    // об одной и той же смене сообщают и событие, и ответ браузера: второй раз молчим (иначе закрывалось открытое меню)
    let was = false;
    this.onChange = () => { if (this.on !== was) { was = this.on; onChange(); } };
    this.onReal = () => {
      if (real() === ui) { clearTimeout(this.timer); closeTab(ui); }
      this.onChange();
    };
    document.addEventListener('fullscreenchange', this.onReal);
    document.addEventListener('webkitfullscreenchange', this.onReal);
  }

  get on() { return expandedBox(this.ui) === this.ui; }

  /** На всю вкладку (не полный экран): Esc браузер сам не обработает. */
  get tab() { return this.ui.classList.contains(TAB); }

  open() {
    if (this.on) return;
    clearTimeout(this.timer);
    if (!canReal(this.ui) || silent) { this.openTab(); return; }
    this.request(true);
  }

  openTab() {
    clearTimeout(this.timer);
    if (openTab(this.ui)) this.onChange();
  }

  /**
   * Просим полный экран. Медленный браузер отвечает, когда редактор уже на всю вкладку, и отказывает именно из-за этого
   * (popover нельзя развернуть) — тогда вкладку сворачиваем и просим ещё раз (Team, 26.12: в iframe редактор занимал
   * только iframe).
   */
  request(again) {
    let late = false;
    this.timer = setTimeout(() => { late = true; silent = true; this.openTab(); }, WAIT);
    const go = this.ui.requestFullscreen || this.ui.webkitRequestFullscreen;
    const p = go.call(this.ui, { navigationUI: 'hide' });
    if (!p || !p.then) return;
    p.then(() => { silent = false; this.onReal(); }, () => {
      if (!late) { this.openTab(); return; }
      silent = false;
      if (!again || !this.tab) return;   // автор уже свернул редактор
      closeTab(this.ui);
      this.request(false);
    });
  }

  /** Свернуть. Возвращает Promise: полноэкранный режим браузер закрывает не сразу. */
  close() {
    clearTimeout(this.timer);
    if (closeTab(this.ui)) this.onChange();
    if (real() !== this.ui) return Promise.resolve();
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    return Promise.resolve(exit.call(document)).catch(() => {});
  }

  destroy() {
    document.removeEventListener('fullscreenchange', this.onReal);
    document.removeEventListener('webkitfullscreenchange', this.onReal);
    this.onChange = () => {};
    this.close();
  }
}
