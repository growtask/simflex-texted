// Перенос блоков через буфер: блок не должен оказаться там, где он не сохраняется (в строке, пункте списка, ячейке).

import { registeredBlocks, defOf, isWrap, wrapSelector } from './registry.js';
import { HOST_CLASS } from './containers.js';

/** Строчные места: сюда блоки не ставят, а сами они стоят в пункте или цитате законно (вложенный список). */
const TEXT_TAG = /^(P|H[1-6]|UL|OL|BLOCKQUOTE)$/;

const standaloneSelector = () => ['.ted-ui-raw', wrapSelector(), ...registeredBlocks().map((d) => d.selector).filter(Boolean)].join(', ');

/** Блок-объект: живёт только сам по себе — в статье или теле контейнера, не внутри абзаца, пункта или ячейки. */
export function isStandalone(el) {
  if (!el || el.nodeType !== 1) return false;
  if (isWrap(el) || el.classList.contains('ted-ui-raw')) return true;
  const def = defOf(el);
  return !!def && (!def.text || !TEXT_TAG.test(el.tagName));
}

/** Блок статьи или тела контейнера, в котором лежит узел. */
export function ownBlockOf(root, node) {
  let n = node;
  while (n && n !== root && n.parentNode !== root && !(n.parentNode && n.parentNode.nodeType === 1 && n.parentNode.classList.contains(HOST_CLASS))) n = n.parentNode;
  return n && n !== root && root.contains(n) ? n : null;
}

/** Вынести блоки из абзацев, списков, цитат и ячеек: абзац режется на месте блока, из остальных блок встаёт следом. */
export function liftBlocks(root) {
  if (!registeredBlocks().length) return false;
  let changed = false;
  const last = new Map();
  for (const el of Array.from(root.querySelectorAll(standaloneSelector()))) {
    if (!isStandalone(el)) continue;
    const top = ownBlockOf(root, el);
    if (!top || top === el) continue;
    // часть другого блока (фото галереи, таблица в своей обёртке) — не трогаем; блок в ячейке — выносим
    let inside = false;
    for (let p = el.parentNode; p && p !== top.parentNode; p = p.parentNode) {
      if (p.nodeName === 'TD' || p.nodeName === 'TH') break;
      if (isStandalone(p)) { inside = true; break; }
    }
    if (inside) continue;
    changed = true;
    if (/^(P|H[1-6])$/.test(top.nodeName)) {
      const rest = top.ownerDocument.createRange();
      rest.setStartAfter(el);
      rest.setEnd(top, top.childNodes.length);
      const tail = top.cloneNode(false);
      tail.removeAttribute('id');
      tail.append(rest.extractContents());
      top.after(el);
      if (hasContent(tail)) el.after(tail);
      if (!hasContent(top)) top.remove();
    } else {
      (last.get(top) || top).after(el);
      last.set(top, el);
    }
  }
  return changed;
}

const hasContent = (el) => !!el.textContent.trim() || !!el.querySelector('img') || hasStandalone(el);

/** Место курсора в конце блока; у блока-объекта — он сам. */
function endOf(block) {
  if (isStandalone(block)) return { node: block };
  const node = /^(UL|OL)$/.test(block.nodeName) && block.lastElementChild ? block.lastElementChild : block;
  return { node, offset: node.childNodes.length };
}

export const hasStandalone = (root) => Array.from(root.querySelectorAll(standaloneSelector())).some(isStandalone);

/**
 * Вставить блоки на место курсора: абзац режется, его начало и конец сливаются с крайними абзацами вставленного; из списка,
 * таблицы, цитаты и другого блока — следом за ним. Возвращает место курсора: { node, offset } (node — сам блок, если он последний).
 */
export function insertBlocks(root, range, nodes) {
  const own = ownBlockOf(root, range.startContainer);
  const isText = (n) => n && n.nodeName === 'P' && !n.className;
  let end = null;
  if (!own) {
    range.deleteContents();
    const all = root.ownerDocument.createDocumentFragment();
    all.append(...nodes);
    range.insertNode(all);
  } else if (/^(P|H[1-6])$/.test(own.nodeName)) {
    const rest = root.ownerDocument.createRange();
    rest.setStart(range.startContainer, range.startOffset);
    rest.setEnd(own, own.childNodes.length);
    const tail = own.cloneNode(false);
    tail.removeAttribute('id');
    tail.append(rest.extractContents());
    if (isText(nodes[0]) && nodes.length > 1 && hasContent(own)) own.append(...nodes.shift().childNodes);
    const last = nodes.at(-1);
    if (hasContent(tail)) {
      if (isText(last)) {
        end = { node: last, offset: last.childNodes.length };
        last.append(...tail.childNodes);
      } else nodes.push(tail);
    }
    own.after(...nodes);
    if (!hasContent(own)) own.remove();
    return end || endOf(last);
  } else own.after(...nodes);
  return endOf(nodes.at(-1));
}
