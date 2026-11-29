// Урезанный Inter для редактора и сайта: латиница, русская и украинская кириллица, знаки, валюты, стрелки, математика.
// Полный InterVariable.woff2 остаётся рядом и подключается через unicode-range только для остальных символов шрифта
// (греческий, вьетнамский и т. п.) — браузер скачивает его, лишь если такие символы есть на странице.
// Символы, которых в Inter нет вовсе (⠿, ✨, эмодзи), не входят ни в один диапазон — за ними полный файл не качается.
//
//   npm install            (один раз: esbuild и subset-font, только для сборки)
//   node bin/font-subset.mjs
//
// Пишет resources/fonts/InterVariable-core.woff2 и оба unicode-range в resources/css/fonts.css (тест test-min.php сверяет).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

export const CORE_RANGES = [
  [0x0000, 0x017f],   // Basic Latin, Latin-1, Latin Extended-A
  [0x0301, 0x0301],   // ударение
  [0x0306, 0x0306],   // кратка (й из и + U+0306)
  [0x0308, 0x0308],   // умлаут (ё из е + U+0308)
  [0x0400, 0x045f],   // кириллица: русский, украинский, белорусский, сербский
  [0x0490, 0x0491],   // Ґ ґ
  [0x2000, 0x206f],   // пунктуация: тире, кавычки, многоточие, пробелы
  [0x20a0, 0x20cf],   // валюты: ₽ € ₸ ₴
  [0x2100, 0x215f],   // № ™ ⅓
  [0x2190, 0x21ff],   // стрелки
  [0x2200, 0x22ff],   // математика: − ≤ ≥ ≠
  [0x2300, 0x23ff],   // ⌘ ⌥
  [0x25a0, 0x25ff],   // геометрические фигуры: ▾ ▪ ◦
  [0xfeff, 0xfeff],
  [0xfffd, 0xfffd],
];

const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
export const unicodeRange = (ranges) => ranges.map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(', ');

/** Символы полного шрифта вне CORE_RANGES (без личной зоны U+E000–F8FF) — диапазоны подряд идущих */
async function restRanges(woff2) {
  const { default: fontverter } = await import('fontverter');
  const { default: hbInit } = await import('harfbuzzjs');
  const hb = await hbInit;
  const face = hb.createFace(hb.createBlob(await fontverter.convert(woff2, 'sfnt')), 0);
  const inCore = (u) => CORE_RANGES.some(([a, b]) => u >= a && u <= b);
  const runs = [];
  for (const u of [...face.collectUnicodes()].sort((a, b) => a - b)) {
    if (inCore(u) || (u >= 0xe000 && u <= 0xf8ff)) continue;
    const last = runs[runs.length - 1];
    if (last && u === last[1] + 1) last[1] = u; else runs.push([u, u]);
  }
  return runs;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const full = readFileSync(`${root}resources/fonts/InterVariable.woff2`);
  let text = '';
  for (const [a, b] of CORE_RANGES) for (let u = a; u <= b; u++) text += String.fromCodePoint(u);
  const core = await subsetFont(full, text, { targetFormat: 'woff2' });
  writeFileSync(`${root}resources/fonts/InterVariable-core.woff2`, core);

  const cssFile = `${root}resources/css/fonts.css`;
  const raw = readFileSync(cssFile, 'utf8');
  const crlf = raw.includes('\r\n');
  let css = raw.replace(/\r\n/g, '\n');
  // в правиле @font-face с этим файлом: строка unicode-range заменяется (или добавляется перед «}»)
  const setRange = (file, range) => {
    const at = css.indexOf(`url("../fonts/${file}")`);
    const end = css.indexOf('\n}', at);
    if (at < 0 || end < 0) throw new Error(`нет @font-face с ${file} в fonts.css`);
    const body = css.slice(at, end).replace(/\n  unicode-range: [^;]*;/, '');
    css = css.slice(0, at) + body + `\n  unicode-range: ${range};` + css.slice(end);
  };
  setRange('InterVariable.woff2', unicodeRange(await restRanges(full)));
  setRange('InterVariable-core.woff2', unicodeRange(CORE_RANGES));
  writeFileSync(cssFile, crlf ? css.replace(/\n/g, '\r\n') : css);
  console.log(`InterVariable.woff2       ${(full.length / 1024).toFixed(1)} КБ (только символы вне core)`);
  console.log(`InterVariable-core.woff2  ${(core.length / 1024).toFixed(1)} КБ`);
  console.log('unicode-range обоих файлов записаны в resources/css/fonts.css');
}
