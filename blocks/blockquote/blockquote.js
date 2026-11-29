// Блок «Цитата» (макет block-quote / Text/quote) — этап 5.4. Текстовый блок: абзацы внутри, ввод и превращение ведёт
// текстовый движок ядра (там же автор цитаты — p.ted-author: имя, должность, инициалы). Здесь — описание, JSON, стили.
import QUOTE_BLOCK from './block.json' with { type: 'json' };
import { registerBlock } from '../../resources/js/core/registry.js';
import { bjEsc, bjLines, bjText, bjCompact } from '../../resources/js/core/blocks-json.js';

registerBlock({
  ...QUOTE_BLOCK,
  // выноска — тоже <blockquote>, но свой блок (class ted-callout)
  match: (el) => el.tagName === 'BLOCKQUOTE' && !el.classList.contains('ted-callout'),
  // Ted.fromBlocks: { "type": "quote", "text": "…", "author": { "name", "role" } }
  fromJson: (b) => `<blockquote><p>${bjLines(b.text)}</p>${b.author?.name ? `<p class="ted-author"><strong>${bjEsc(b.author.name)}</strong>${b.author.role ? `<br>${bjEsc(b.author.role)}` : ''}</p>` : ''}</blockquote>`,
  toJson: (el) => {
    const author = el.querySelector(':scope > p.ted-author');
    const main = [...el.children].filter((p) => p !== author);
    if (main.length !== 1) return null;
    const out = { type: 'quote', text: bjText(main[0]) };
    if (author) {
      const name = author.querySelector(':scope > strong');
      out.author = bjCompact({ name: name ? name.textContent : '', role: [...author.childNodes].filter((n) => n !== name && n.nodeName !== 'BR').map((n) => n.textContent).join('') });
    }
    return out;
  },
});
