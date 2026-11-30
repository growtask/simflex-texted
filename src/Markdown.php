<?php

declare(strict_types=1);

namespace Simflex\Texted;

/**
 * Markdown → HTML блоков texted на сервере — то же, что markdownToHtml в браузере (resources/js/core/markdown.js),
 * байт в байт (общие примеры tests/json/vectors.json). Правила те же: заголовки # → h2, ## → h3 …, абзацы, жирный,
 * курсив, зачёркнутый, код в строке, ссылки, картинки, списки (вложенные), чек-листы «- [ ]», цитаты, выноски
 * «> [!NOTE]», блоки кода ```язык, линия ---, таблицы | a | b |. Результат не очищен — дальше обычная очистка.
 * Линия и выноска берутся из реестра блоков (block.json → markdown, MarkdownAlert), ядро блоков не знает.
 */
final class Markdown
{
    private const CALLOUT_TITLE = [
        'note' => 'Заметка', 'tip' => 'Совет', 'info' => 'Информация',
        'important' => 'Важно', 'warning' => 'Внимание', 'caution' => 'Осторожно',
    ];

    /** Пробел как \s в JavaScript (класс без скобок). */
    private const S = Json::WS;

    private static function re(string $name): string
    {
        $s = self::S;
        return match ($name) {
            'fence' => '/^[' . $s . ']{0,3}(```|~~~)[' . $s . ']*([A-Za-z0-9_+#.-]*)[' . $s . ']*$/u',
            'heading' => '/^[' . $s . ']{0,3}(#{1,6})[' . $s . ']+(.*?)[' . $s . ']*#*[' . $s . ']*$/u',
            'rule' => '/^[' . $s . ']{0,3}([-*_])([' . $s . ']*\1){2,}[' . $s . ']*$/u',
            'quote' => '/^[' . $s . ']{0,3}>[' . $s . ']?(.*)$/u',
            'item' => '/^([' . $s . ']*)([-*+]|[0-9]+[.)])[' . $s . ']+(.*)$/u',
            'table' => '/^[' . $s . ']*\|.*\|[' . $s . ']*$/u',
            'tableSep' => '/^[' . $s . ']*\|?[' . $s . ']*:?-{2,}:?[' . $s . ']*(\|[' . $s . ']*:?-{2,}:?[' . $s . ']*)*\|?[' . $s . ']*$/u',
        };
    }

    /** Совпадение без перевода строки в конце: «$» в PCRE иначе берёт и место перед последним \n. */
    private static function match(string $re, string $line, ?array &$m = null): bool
    {
        return preg_match(str_replace('$/u', '$/uD', $re), $line, $m) === 1;
    }

    private static function esc(string $s): string
    {
        return Json::escape($s);
    }

    /** Строчная разметка: код, картинки, ссылки, жирный, курсив, зачёркнутый. Текст экранируется до разбора. */
    public static function inline(string $text): string
    {
        $s = self::S;
        $codes = [];
        $escs = [];
        $t = (string) preg_replace_callback('/\\\\([\\\\`*_[\]<>|#!.+-])/u', static function (array $m) use (&$escs): string {
            $escs[] = $m[1];
            return "\x01" . (count($escs) - 1) . "\x01";
        }, $text);
        $t = (string) preg_replace_callback('/`([^`\n]+)`/u', static function (array $m) use (&$codes): string {
            $codes[] = $m[1];
            return "\x00" . (count($codes) - 1) . "\x00";
        }, $t);
        $t = self::esc($t);
        $title = '(?:[' . $s . ']+&quot;[^&]*&quot;)?[' . $s . ']*\)';
        $t = (string) preg_replace('/!\[([^\]]*)\]\([' . $s . ']*([^)' . $s . ']+)' . $title . '/u', '<img src="$2" alt="$1">', $t);
        $t = (string) preg_replace('/\[([^\]]+)\]\([' . $s . ']*([^)' . $s . ']+)' . $title . '/u', '<a href="$2">$1</a>', $t);
        $t = (string) preg_replace('/&lt;(https?:\/\/[^' . $s . '&]+)&gt;/u', '<a href="$1">$1</a>', $t);
        $t = (string) preg_replace('/(\*\*|__)(?=[^' . $s . '])([\s\S]*?[^' . $s . '])\1/u', '<strong>$2</strong>', $t);
        $t = (string) preg_replace('/(^|[^A-Za-z0-9_*])\*(?=[^' . $s . '])([^*\n]*?[^' . $s . '])\*(?![A-Za-z0-9_])/u', '$1<em>$2</em>', $t);
        $t = (string) preg_replace('/(^|[^A-Za-z0-9_])_(?=[^' . $s . '])([^_\n]*?[^' . $s . '])_(?![A-Za-z0-9_])/u', '$1<em>$2</em>', $t);
        $t = (string) preg_replace('/~~(?=[^' . $s . '])([\s\S]*?[^' . $s . '])~~/u', '<s>$1</s>', $t);
        $t = str_replace("\n", ' ', (string) preg_replace('/ {2,}\n|\\\\\n/u', '<br>', $t));
        $t = (string) preg_replace_callback('/\x00([0-9]+)\x00/', static fn (array $m): string => '<code>' . self::esc($codes[(int) $m[1]]) . '</code>', $t);
        return (string) preg_replace_callback('/\x01([0-9]+)\x01/', static fn (array $m): string => self::esc($escs[(int) $m[1]]), $t);
    }

    /** Список (вложенность — по отступу): строки начиная с $first → [html, следующая строка]. @param list<string> $lines */
    private static function list(array $lines, int $first): array
    {
        self::match(self::re('item'), $lines[$first], $m0);
        $base = Json::length($m0[1]);
        $ordered = preg_match('/[0-9]/', $m0[2]) === 1;
        $items = [];
        $i = $first;
        $n = count($lines);
        while ($i < $n) {
            $isItem = self::match(self::re('item'), $lines[$i], $m);
            if (!$isItem || Json::length($m[1]) < $base) {
                if ($isItem || Json::trim($lines[$i]) === '' || preg_match('/^[' . self::S . ']/u', $lines[$i]) !== 1 || !$items) {
                    break;
                }
                $items[count($items) - 1]['text'] .= "\n" . Json::trim($lines[$i]);   // продолжение пункта
                $i++;
                continue;
            }
            if (Json::length($m[1]) > $base) {   // вложенный список — в последний пункт
                [$html, $next] = self::list($lines, $i);
                if ($items) {
                    $items[count($items) - 1]['nested'] .= $html;
                }
                $i = $next;
                continue;
            }
            if ((preg_match('/[0-9]/', $m[2]) === 1) !== $ordered) {
                break;
            }
            $task = preg_match('/^\[([ xX])\][' . self::S . ']+(.*)$/uD', $m[3], $tm) === 1;
            $items[] = ['text' => $task ? $tm[2] : $m[3], 'checked' => $task ? $tm[1] !== ' ' : null, 'nested' => ''];
            $i++;
        }
        $checklist = !$ordered && $items && count(array_filter($items, static fn (array $it): bool => $it['checked'] !== null)) === count($items);
        $tag = $ordered ? 'ol' : 'ul';
        $lis = '';
        foreach ($items as $it) {
            $lis .= '<li' . ($checklist && $it['checked'] ? ' class="ted-checked"' : '') . '>' . self::inline($it['text']) . $it['nested'] . '</li>';
        }
        return ['<' . $tag . ($checklist ? ' class="ted-checklist"' : '') . '>' . $lis . '</' . $tag . '>', $i];
    }

    /** Таблица GFM: первая строка — шапка, вторая — разделитель. @param list<string> $lines */
    private static function table(array $lines, int $first): array
    {
        $cells = static fn (string $l): array => array_map(
            static fn (string $c): string => Json::trim($c),
            explode('|', (string) preg_replace('/^\||\|$/D', '', Json::trim($l)))
        );
        $head = $cells($lines[$first]);
        $i = $first + 2;
        $rows = [];
        while ($i < count($lines) && self::match(self::re('table'), $lines[$i])) {
            $rows[] = $cells($lines[$i++]);
        }
        $th = '';
        foreach ($head as $c) {
            $th .= '<th>' . self::inline($c) . '</th>';
        }
        $body = '';
        foreach ($rows as $r) {
            $body .= '<tr>';
            foreach (array_keys($head) as $k) {
                $body .= '<td>' . self::inline(isset($r[$k]) && $r[$k] !== '' ? $r[$k] : '') . '</td>';
            }
            $body .= '</tr>';
        }
        return ['<table><thead><tr>' . $th . '</tr></thead><tbody>' . $body . '</tbody></table>', $i];
    }

    /** Markdown-документ → HTML блоков texted (дальше — обычная очистка). */
    public static function toHtml(string $md): string
    {
        $lines = explode("\n", str_replace("\t", '    ', (string) preg_replace('/\r\n?/', "\n", $md)));
        $out = [];
        $para = [];
        $flush = static function () use (&$para, &$out): void {
            if ($para) {
                $out[] = '<p>' . self::inline(implode("\n", $para)) . '</p>';
            }
            $para = [];
        };
        $n = count($lines);
        for ($i = 0; $i < $n;) {
            $line = $lines[$i];
            if (Json::trim($line) === '') {
                $flush();
                $i++;
                continue;
            }
            if (self::match(self::re('fence'), $line, $m)) {
                $flush();
                $code = [];
                $i++;
                $end = '/^[' . self::S . ']{0,3}' . $m[1] . '[' . self::S . ']*$/uD';
                while ($i < $n && preg_match($end, $lines[$i]) !== 1) {
                    $code[] = $lines[$i++];
                }
                $i++;
                $out[] = '<pre' . ($m[2] !== '' ? ' data-lang="' . self::esc(strtolower($m[2])) . '"' : '') . '><code>'
                    . self::esc(implode("\n", $code)) . '</code></pre>';
                continue;
            }
            if (self::match(self::re('heading'), $line, $m)) {
                $flush();
                $level = min(6, strlen($m[1]) + 1);
                $out[] = '<h' . $level . '>' . self::inline($m[2]) . '</h' . $level . '>';
                $i++;
                continue;
            }
            if (self::match(self::re('rule'), $line) && !($para && preg_match('/^[' . self::S . ']*-+[' . self::S . ']*$/uD', $line) === 1)) {
                $flush();
                $rule = Blocks::getMarkdownBlock('---');
                if ($rule) {
                    $out[] = $rule[1]->fromJson([], $rule[0], new Json());
                }
                $i++;
                continue;
            }
            if (self::match(self::re('quote'), $line)) {
                $flush();
                $body = [];
                while ($i < $n && self::match(self::re('quote'), $lines[$i], $qm)) {
                    $body[] = $qm[1];
                    $i++;
                }
                if (preg_match('/^\[!(NOTE|TIP|INFO|IMPORTANT|WARNING|CAUTION)\][' . self::S . ']*(.*)$/uiD', $body[0], $c) === 1) {
                    $title = $c[2] !== '' ? $c[2] : self::CALLOUT_TITLE[strtolower($c[1])];
                    $inner = self::toHtml(implode("\n", array_slice($body, 1)));
                    $alert = Blocks::getMarkdownAlert();
                    $out[] = $alert ? $alert->fromMarkdownAlert(self::inline($title), $inner)
                        : '<blockquote><p><strong>' . self::inline($title) . '</strong></p>' . $inner . '</blockquote>';
                } else {
                    $out[] = '<blockquote>' . self::toHtml(implode("\n", $body)) . '</blockquote>';
                }
                continue;
            }
            if (self::match(self::re('item'), $line)) {
                $flush();
                [$html, $next] = self::list($lines, $i);
                $out[] = $html;
                $i = $next;
                continue;
            }
            if (self::match(self::re('table'), $line) && $i + 1 < $n && self::match(self::re('tableSep'), $lines[$i + 1])) {
                $flush();
                [$html, $next] = self::table($lines, $i);
                $out[] = $html;
                $i = $next;
                continue;
            }
            $para[] = (string) preg_replace('/^[' . self::S . ']+/u', '', $line);
            $i++;
        }
        $flush();
        return implode("\n", $out);
    }
}
