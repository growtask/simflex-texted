<?php

declare(strict_types=1);

namespace Simflex\Texted;

/**
 * Описание документа списком блоков (JSON) → HTML на сервере — то же, что Ted.fromBlocks в браузере
 * (resources/js/core/blocks-json.js → blocksToHtml и fromJson блоков). Для агентов и скриптов: не нужно знать классы ted-*.
 *
 * Сборка блока — в его папке (blocks/<тип>/<Тип>Json.php, JsonBlock); здесь — виды ядра (html, markdown) и правила,
 * общие для всех блоков. Строки ведут себя как в JavaScript (String(), trim, \s с пробелами Unicode, длина в UTF-16):
 * HTML совпадает с браузером байт в байт (общие примеры tests/json/vectors.json). Результат не очищен —
 * сохранять только через Config::fromJson (сборка + очистка, как $ted->clean).
 */
final class Json
{
    /** Пробелы, как \s в JavaScript (с пробелами Unicode). */
    public const WS = '\t\n\x{0B}\f\r \x{A0}\x{1680}\x{2000}-\x{200A}\x{2028}\x{2029}\x{202F}\x{205F}\x{3000}\x{FEFF}';

    /**
     * Список блоков → HTML. Неизвестный вид пропускается и попадает в $skipped (как в браузере).
     * @param mixed $list
     * @param list<mixed> $skipped
     */
    public function blocks(mixed $list, array &$skipped = []): string
    {
        $out = '';
        foreach (self::isList($list) ? $list : [] as $b) {
            $type = is_array($b) && array_key_exists('type', $b) ? $b['type'] : null;
            $html = is_array($b) && (is_string($type) || is_int($type) || is_float($type)) ? $this->one($b, self::str($type)) : null;
            if ($html === null) {
                $skipped[] = is_array($b) ? $type : null;
                continue;
            }
            $out .= $html;
        }
        return $out;
    }

    /** Вложенные блоки контейнера (аккордеон, вкладки, колонки): blocks или text → абзац; неизвестные молча пропускаются. */
    public function children(mixed $item): string
    {
        $blocks = self::get($item, 'blocks');
        if (!self::truthy($blocks)) {
            $text = self::get($item, 'text');
            $blocks = self::truthy($text) ? [['type' => 'p', 'text' => $text]] : [];
        }
        return $this->blocks($blocks);
    }

    /** @param array<string, mixed> $b */
    private function one(array $b, string $type): ?string
    {
        $def = Blocks::get($type);
        $block = $def ? Blocks::getJsonBlock($def['type']) : null;
        if ($block) {
            return $block->fromJson($b, $def['type'], $this);
        }
        if ($type === 'html') {
            return self::str(self::truthy($b['html'] ?? null) ? $b['html'] : '');
        }
        if ($type === 'markdown') {
            return Markdown::toHtml(self::str(self::truthy($b['text'] ?? null) ? $b['text'] : ''));
        }
        return null;
    }

    // --- правила, общие для блоков (bjEsc, bjLines, bjBg, bjAlign, bjCls) ---

    /** Текст для HTML (bjEsc): null — пусто, остальное — как String() в JavaScript. */
    public static function esc(mixed $v): string
    {
        return self::escape($v === null ? '' : self::str($v));
    }

    /** Экранирование готовой строки: & < > " (как в браузере, без апострофа). */
    public static function escape(string $s): string
    {
        return str_replace(['&', '<', '>', '"'], ['&amp;', '&lt;', '&gt;', '&quot;'], $s);
    }

    /** Многострочный текст: переводы строк → <br> (bjLines). */
    public static function lines(mixed $v): string
    {
        return (string) preg_replace('/\r?\n/', '<br>', self::esc($v));
    }

    /** Фон блока: ted-bg-gray | ted-bg-color1 | ted-bg-color2 (bjBg). @param array<string, mixed> $b */
    public static function bg(array $b): string
    {
        $bg = $b['bg'] ?? null;
        return in_array($bg, ['gray', 'color1', 'color2'], true) ? 'ted-bg-' . $bg : '';
    }

    /** Выравнивание: ted-align-center | ted-align-right (bjAlign). @param array<string, mixed> $b */
    public static function align(array $b): string
    {
        $al = $b['align'] ?? null;
        return in_array($al, ['center', 'right'], true) ? 'ted-align-' . $al : '';
    }

    /** Атрибут class из непустых имён (bjCls). */
    public static function cls(string ...$names): string
    {
        $list = array_values(array_filter($names, static fn (string $n): bool => $n !== ''));
        return $list ? ' class="' . implode(' ', $list) . '"' : '';
    }

    // --- строки и значения как в JavaScript ---

    /** String(v) в JavaScript: true → «true», 1.5 → «1.5», массив → через запятую, объект → «[object Object]». */
    public static function str(mixed $v): string
    {
        if (is_string($v)) {
            return $v;
        }
        if ($v === null) {
            return 'null';
        }
        if (is_bool($v)) {
            return $v ? 'true' : 'false';
        }
        if (is_int($v)) {
            return (string) $v;
        }
        if (is_float($v)) {
            return self::number($v);
        }
        if (is_array($v)) {
            if (!self::isList($v)) {
                return '[object Object]';
            }
            return implode(',', array_map(static fn (mixed $x): string => $x === null ? '' : self::str($x), $v));
        }
        return '';
    }

    /** Число как в JavaScript: 2.0 → «2», 0.1 → «0.1». */
    public static function number(float $n): string
    {
        if (is_nan($n)) {
            return 'NaN';
        }
        if (is_infinite($n)) {
            return $n > 0 ? 'Infinity' : '-Infinity';
        }
        if ($n == floor($n) && abs($n) < 1e21) {
            return $n == 0 ? '0' : sprintf('%.0f', $n);
        }
        $s = (string) $n;   // PHP 8: кратчайшее точное представление, как в JavaScript
        return str_contains($s, 'E') ? strtolower(str_replace('E+', 'e+', $s)) : $s;
    }

    /** Истинность в JavaScript: '', 0, null, false — ложь; пустой массив и объект — истина. */
    public static function truthy(mixed $v): bool
    {
        if (is_array($v)) {
            return true;
        }
        if (is_float($v)) {
            return $v != 0 && !is_nan($v);
        }
        return $v !== null && $v !== false && $v !== '' && $v !== 0;
    }

    /** Поле объекта (o?.name): не объект или нет поля — null. */
    public static function get(mixed $o, string $key): mixed
    {
        return is_array($o) && !self::isList($o) && array_key_exists($key, $o) ? $o[$key] : null;
    }

    /** Массив JSON ([…]), а не объект. */
    public static function isList(mixed $v): bool
    {
        return is_array($v) && array_is_list($v);
    }

    /** Список из поля (b.items || []): не массив — пусто. @return list<mixed> */
    public static function items(mixed $v): array
    {
        return self::isList($v) ? $v : [];
    }

    /** trim() в JavaScript (с пробелами Unicode). */
    public static function trim(string $s): string
    {
        return (string) preg_replace('/^[' . self::WS . ']+|[' . self::WS . ']+$/u', '', $s);
    }

    /** Подряд идущие пробелы → один, края обрезаны, не длиннее $max знаков UTF-16 (embedLine, prodLine). */
    public static function line(mixed $v, int $max): string
    {
        $s = $v === null ? '' : self::str($v);
        return self::slice(self::trim((string) preg_replace('/[' . self::WS . ']+/u', ' ', $s)), $max);
    }

    // Строки — без mbstring (пакету он не нужен): знаки UTF-8 разбираются регулярными выражениями.

    /** Знаки строки UTF-8. @return list<string> */
    public static function chars(string $s): array
    {
        return preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    }

    /** Код знака UTF-8. */
    public static function ord(string $ch): int
    {
        $b = array_values(unpack('C*', $ch) ?: []);
        return match (count($b)) {
            1 => $b[0],
            2 => (($b[0] & 0x1F) << 6) | ($b[1] & 0x3F),
            3 => (($b[0] & 0x0F) << 12) | (($b[1] & 0x3F) << 6) | ($b[2] & 0x3F),
            default => (($b[0] & 0x07) << 18) | (($b[1] & 0x3F) << 12) | (($b[2] & 0x3F) << 6) | ($b[3] & 0x3F),
        };
    }

    /** slice(0, n) в JavaScript: длина в знаках UTF-16 (эмодзи — два; разрезанная пара не остаётся). */
    public static function slice(string $s, int $max): string
    {
        if (strlen($s) <= $max) {
            return $s;
        }
        $out = '';
        $n = 0;
        foreach (self::chars($s) as $ch) {
            $n += strlen($ch) === 4 ? 2 : 1;
            if ($n > $max) {
                break;
            }
            $out .= $ch;
        }
        return $out;
    }

    /** Длина строки в знаках UTF-16 (length в JavaScript). */
    public static function length(string $s): int
    {
        $n = 0;
        foreach (self::chars($s) as $ch) {
            $n += strlen($ch) === 4 ? 2 : 1;
        }
        return $n;
    }

    /** toLowerCase / toUpperCase: с mbstring — полностью, без него — латиница, кириллица и ё. */
    public static function lower(string $s): string
    {
        return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtr(strtolower($s), self::cyr(false));
    }

    public static function upper(string $s): string
    {
        return function_exists('mb_strtoupper') ? mb_strtoupper($s, 'UTF-8') : strtr(strtoupper($s), self::cyr(true));
    }

    /** @return array<string, string> строчная кириллица → прописная (или наоборот) */
    private static function cyr(bool $up): array
    {
        static $map = null;
        if ($map === null) {
            $map = [];
            foreach (array_merge(range(0x430, 0x44F), range(0x450, 0x45F)) as $c) {
                $map[self::chr($c)] = self::chr($c < 0x450 ? $c - 0x20 : $c - 0x50);
            }
        }
        return $up ? $map : array_flip($map);
    }

    /** Знак UTF-8 по коду. */
    public static function chr(int $c): string
    {
        return match (true) {
            $c < 0x80 => chr($c),
            $c < 0x800 => chr(0xC0 | ($c >> 6)) . chr(0x80 | ($c & 0x3F)),
            $c < 0x10000 => chr(0xE0 | ($c >> 12)) . chr(0x80 | (($c >> 6) & 0x3F)) . chr(0x80 | ($c & 0x3F)),
            default => chr(0xF0 | ($c >> 18)) . chr(0x80 | (($c >> 12) & 0x3F)) . chr(0x80 | (($c >> 6) & 0x3F)) . chr(0x80 | ($c & 0x3F)),
        };
    }

    /**
     * Сайт адреса, как new URL(url).hostname в браузере: строчными, русские домены — в xn--… (punycode);
     * не разобрать (знаки, которых не бывает в домене) — пусто.
     */
    public static function hostname(string $url): string
    {
        $host = parse_url($url, PHP_URL_HOST);
        if (!is_string($host) || $host === '') {
            return '';
        }
        if (preg_match('/^[\x20-\x7E]+$/D', $host) === 1) {
            return strtolower($host);
        }
        $labels = [];
        foreach (explode('.', self::lower($host)) as $label) {
            if (preg_match('/^[\p{L}\p{N}\p{M}_-]*$/uD', $label) !== 1) {
                return '';
            }
            $labels[] = preg_match('/^[\x20-\x7E]*$/D', $label) === 1 ? $label : 'xn--' . self::punycode($label);
        }
        return implode('.', $labels);
    }

    /** Punycode (RFC 3492) одной части домена — как в браузере. */
    private static function punycode(string $label): string
    {
        $cps = array_map([self::class, 'ord'], self::chars($label));
        $out = implode('', array_map('chr', array_filter($cps, static fn (int $c): bool => $c < 0x80)));
        $b = strlen($out);
        $h = $b;
        if ($b > 0) {
            $out .= '-';
        }
        $n = 0x80;
        $delta = 0;
        $bias = 72;
        $digit = static fn (int $d): string => chr($d < 26 ? $d + 97 : $d + 22);
        $total = count($cps);
        while ($h < $total) {
            $m = min(array_filter($cps, static fn (int $c): bool => $c >= $n));
            $delta += ($m - $n) * ($h + 1);
            $n = $m;
            foreach ($cps as $c) {
                if ($c < $n) {
                    $delta++;
                }
                if ($c === $n) {
                    $q = $delta;
                    for ($k = 36;; $k += 36) {
                        $t = $k <= $bias ? 1 : ($k >= $bias + 26 ? 26 : $k - $bias);
                        if ($q < $t) {
                            break;
                        }
                        $out .= $digit($t + ($q - $t) % (36 - $t));
                        $q = intdiv($q - $t, 36 - $t);
                    }
                    $out .= $digit($q);
                    // adapt
                    $d = $h === $b ? intdiv($delta, 700) : intdiv($delta, 2);
                    $d += intdiv($d, $h + 1);
                    $k = 0;
                    while ($d > 455) {
                        $d = intdiv($d, 35);
                        $k += 36;
                    }
                    $bias = $k + intdiv(36 * $d, $d + 38);
                    $delta = 0;
                    $h++;
                }
            }
            $delta++;
            $n++;
        }
        return $out;
    }

    /** Адрес из описания: https / http / путь на сайте, без пробелов и кавычек, по правилу urlOk (embed, product). */
    public static function linkOk(mixed $v, string $kind = 'link'): bool
    {
        $s = self::trim(self::truthy($v) ? self::str($v) : '');
        return $s !== '' && preg_match('~^(https?://|/(?!/))~i', $s) === 1 && Sanitizer::urlOk($s, $kind)
            && preg_match('/[' . self::WS . '<>"\'`]/u', $s) !== 1;
    }
}
