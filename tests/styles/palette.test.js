import { group, test, eq } from '../harness.js';

group('Цвета только из дизайн-системы «Симфлекс АИ» (16.11.2026)', () => {
  // Стили цвета библиотеки (main/*, text-icon/*, states/*). Палитра подсветки синтаксиса кода — отдельная, в Figma её нет.
  const DS = ['4D4D4D', '919599', 'DADFE5', '0D0D0D', 'FFFFFF', '262626', 'EDF3FA', '1975F7', '1461CC', '63A1F7', '104FA6', 'D2E2F7', '6161F2', '4D4DBF', '9191F2', '38388C', 'E5E5FF', '0E8C0E', 'C3E5C3', '98D998', 'CC2929', 'FFCCCC', 'FFA6A6', '737300', 'F2F2AA', 'D9D998', '616466', 'C1C7CC', 'DFE4EB', 'FFF', '000'];
  const SYNTAX = ['0550AE', '0A3069', '116329', '6E7781', '8250DF', '953800', 'CF222E', '79C0FF', '7EE787', '8B949E', 'A5D6FF', 'D2A8FF', 'FF7B72', 'FFA657'];
  test('в dist/ted.css нет цветов вне стилей дизайн-системы (кроме подсветки кода)', async () => {
    const css = await (await fetch('../dist/ted.css', { cache: 'no-store' })).text();
    const found = [...new Set((css.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).map((h) => h.slice(1).toUpperCase()))];
    const extra = found.filter((h) => !DS.includes(h) && !SYNTAX.includes(h));
    eq(extra.join(', '), '', 'цвета вне дизайн-системы');
  });
});
