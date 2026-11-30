// Своя история изменений (Ctrl+Z / Ctrl+Y).
// Браузерный undo ломается, как только DOM меняется скриптом, поэтому
// храним снимки содержимого вместе с позицией курсора.
// Набор текста группируется: снимок делается после паузы.

import { saveSelection, restoreSelection } from './selection.js';
import { wrapSelector } from './registry.js';

// Служебные атрибуты интерфейса не должны попадать в историю
const UI_ATTRS = / data-tedui-[a-z-]+="[^"]*"/g;

export class History {
  constructor(root, { limit = 300, delay = 500, onRestore = null } = {}) {
    this.root = root;
    this.limit = limit;
    this.delay = delay;
    this.onRestore = onRestore;
    this.stack = [];
    this.index = -1;
    this.timer = null;
  }

  snapshot() {
    // обёртки правки (медиа) — без их панелей; служебные поля блоков (data-tedui-m: адрес, подпись) — тоже: их собирает интерфейс
    // заново, а восстановленные из снимка остались бы без обработчиков и лишний раз отличали бы снимки (22.11)
    // копия — в отдельном пустом документе, а не в странице: картинки копии не грузятся и не попадают в загрузки (30.11)
    let root = this.root;
    if (root.querySelector(wrapSelector() + ', [data-tedui-m]')) {
      if (!this.doc) this.doc = root.ownerDocument.implementation.createHTMLDocument('');
      root = this.doc.importNode(root, true);
    }
    if (root !== this.root) root.querySelectorAll('[data-tedui-media-panel], [data-tedui-m]').forEach(node => node.remove());
    return {
      html: root.innerHTML.replace(UI_ATTRS, ''),
      sel: saveSelection(this.root),
    };
  }

  reset() {
    clearTimeout(this.timer);
    this.stack = [this.snapshot()];
    this.index = 0;
  }

  /** Зафиксировать текущее состояние (если оно изменилось). */
  commit() {
    clearTimeout(this.timer);
    this.timer = null;
    const snap = this.snapshot();
    const cur = this.stack[this.index];
    if (cur && cur.html === snap.html) {
      cur.sel = snap.sel || cur.sel;
      return false;
    }
    this.stack.splice(this.index + 1);
    this.stack.push(snap);
    if (this.stack.length > this.limit) this.stack.shift();
    this.index = this.stack.length - 1;
    return true;
  }

  /** Отложенный снимок — для набора текста. */
  schedule() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.commit(), this.delay);
  }

  canUndo() {
    return this.index > 0 || this.timer !== null;
  }

  canRedo() {
    return this.index < this.stack.length - 1;
  }

  undo() {
    this.commit();
    if (this.index <= 0) return false;
    this.index -= 1;
    this.apply(this.stack[this.index]);
    return true;
  }

  redo() {
    if (this.timer) this.commit();
    if (this.index >= this.stack.length - 1) return false;
    this.index += 1;
    this.apply(this.stack[this.index]);
    return true;
  }

  /**
   * Снимок → документ. Меняются только блоки между общим началом и общим концом (29.11): раньше заменялось всё
   * содержимое, и браузер заново считал стили всех блоков — отмена на статье из 1000 блоков шла ~300 мс; заодно не
   * перезагружаются картинки и не теряются обёртки медиа у блоков, которых отмена не касается.
   */
  apply(snap) {
    const tpl = document.createElement('template');
    tpl.innerHTML = snap.html;
    const next = Array.from(tpl.content.childNodes);
    const cur = Array.from(this.root.childNodes);
    const same = (a, b) => a.nodeType === b.nodeType && (a.nodeType === 1 ? this.cleanHtml(a) === b.outerHTML : a.nodeValue === b.nodeValue);
    let head = 0;
    while (head < cur.length && head < next.length && same(cur[head], next[head])) head += 1;
    let tail = 0;
    while (tail < cur.length - head && tail < next.length - head && same(cur[cur.length - 1 - tail], next[next.length - 1 - tail])) tail += 1;
    const anchor = cur[cur.length - tail] || null;
    for (const node of cur.slice(head, cur.length - tail)) node.remove();
    for (const node of next.slice(head, next.length - tail)) this.root.insertBefore(node, anchor);
    restoreSelection(this.root, snap.sel);
    if (this.onRestore) this.onRestore();
  }

  /** HTML блока верхнего уровня так, как его записывает snapshot(): без панелей медиа, служебных полей и атрибутов. */
  cleanHtml(el) {
    let node = el;
    if (el.querySelector('[data-tedui-media-panel], [data-tedui-m]') || el.matches(wrapSelector())) {
      node = el.cloneNode(true);
      node.querySelectorAll('[data-tedui-media-panel], [data-tedui-m]').forEach((n) => n.remove());
    }
    return node.outerHTML.replace(UI_ATTRS, '');
  }
}
