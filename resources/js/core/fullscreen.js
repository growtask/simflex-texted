// Во весь экран (настройка fullscreen): редактор — в полноэкранный режим браузера. Если браузер не умеет (iPhone), не разрешил
// или молчит (встроенные браузеры программ), редактор занимает всю вкладку: верхний слой страницы (Popover API) — transform
// и overflow окна админки на него не действуют (заказчик 25.12).

const TAB = 'is-fulltab';
const WAIT = 500;   // сколько ждём ответа браузера

const real = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const canReal = (ui) => !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (ui.requestFullscreen || ui.webkitRequestFullscreen));
const canTab = (ui) => typeof ui.showPopover === 'function';

/** Развёрнутый редактор (во весь экран или на всю вкладку), в котором лежит узел, или null. */
export function expandedBox(node) {
  const full = real();
  if (full && full.contains(node)) return full;
  return (node && node.closest && node.closest(`.ted-ui.${TAB}`)) || null;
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
    this.onChange = onChange;
    this.timer = 0;
    this.onReal = () => {
      clearTimeout(this.timer);
      if (real() === ui) closeTab(ui);   // браузер ответил позже: полный экран вместо вкладки
      onChange();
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
    const fallback = () => { clearTimeout(this.timer); if (openTab(this.ui)) this.onChange(); };
    if (!canReal(this.ui)) { fallback(); return; }
    this.timer = setTimeout(fallback, WAIT);
    const go = this.ui.requestFullscreen || this.ui.webkitRequestFullscreen;
    const p = go.call(this.ui, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(fallback);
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
