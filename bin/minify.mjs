// Сжатые копии сборки для сайтов и CMS: dist/ted.min.js, dist/ted.min.css, dist/content.min.js.
// Обычные dist/ted.js, ted.css, content.js не меняются (их читают тесты и отладка).
//
//   npm install            (один раз: esbuild, только для сборки — в пакет не входит)
//   node bin/minify.mjs    (php bin/build.php вызывает сам, если esbuild установлен)
//
// Первая строка сжатого файла — sha256 исходного без первой строки (там дата сборки): php bin/test.php сверяет,
// что сжатые файлы не отстали от сборки. Та же функция — sourceHash() в bin/test.php.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

export const FILES = [
  ['ted.js', 'ted.min.js', 'js'],
  ['ted.css', 'ted.min.css', 'css'],
  ['content.js', 'content.min.js', 'js'],
  ['ted.docx.js', 'ted.docx.min.js', 'js'],   // Word — отдельный файл (bin/build.json → lazy)
];

/** sha256 текста без первой строки (дата сборки) и без \r — git на Windows может хранить файлы с CRLF */
export const sourceHash = (text) => {
  const lf = text.replace(/\r\n/g, '\n');
  return createHash('sha256').update(lf.slice(lf.indexOf('\n') + 1)).digest('hex');
};

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
for (const [from, to, loader] of FILES) {
  const src = readFileSync(dist + from, 'utf8');
  const sha = sourceHash(src);
  const version = (src.match(/Ted v?(\d+\.\d+\.\d+)/) || [])[1] || '';
  // target не задаём: синтаксис остаётся как в исходниках (без перевода под старые браузеры)
  const { code } = await transform(src, { loader, minify: true, legalComments: 'none', charset: 'utf8' });
  writeFileSync(dist + to, `/*! texted ${version} ${from} sha256:${sha} */\n${code}`);
  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1);
  console.log(`dist/${to.padEnd(15)} ${kb(code).padStart(7)} КБ (было ${kb(src)})`);
}
