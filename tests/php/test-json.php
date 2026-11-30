<?php

declare(strict_types=1);

/**
 * Сборка статьи из описания JSON на сервере (Blocks::fromJson, Config::fromJson) — то же, что Ted.fromBlocks в браузере.
 *
 *   php tests/php/test-json.php
 *
 * Общие примеры tests/json/vectors.json (браузер: tests/json/make-vectors.html, пересборка — php bin/make-json-vectors.php):
 * HTML сервера совпадает с браузером байт в байт, пропущенные виды — те же. Плюс: jsonExample каждого блока собирается,
 * набор поля превращает лишние блоки в текст, результат очищен.
 */

use Simflex\Texted\Blocks;
use Simflex\Texted\Config;
use Simflex\Texted\Sanitizer;

require __DIR__ . '/bootstrap.php';

$failures = [];
$checks = 0;
$ok = static function (bool $cond, string $name) use (&$failures, &$checks): void {
    $checks++;
    if (!$cond) {
        $failures[] = $name;
    }
};
$diff = static function (string $a, string $b): string {
    $i = 0;
    $n = min(strlen($a), strlen($b));
    while ($i < $n && $a[$i] === $b[$i]) {
        $i++;
    }
    return "\n      браузер: …" . substr($b, max(0, $i - 40), 120) . "\n      сервер:  …" . substr($a, max(0, $i - 40), 120);
};

// --- общие примеры с браузером ---
$vectors = json_decode((string) file_get_contents(dirname(__DIR__) . '/json/vectors.json'), true, 512, JSON_THROW_ON_ERROR);
$server = Config::fromArray([]);
// состав блоков и текст: теги → пробелы, видны только классы блоков и жирный
$shape = static fn(string $h): string => trim(preg_replace('/\s+/u', ' ', preg_replace_callback('/<(\/?)([a-z0-9]+)([^>]*)>/i', static function (array $m): string {
    preg_match('/class="([^"]*)"/', $m[3], $c);
    return ' <' . $m[1] . ($m[2] === 'strong' ? 'strong' : ($c[1] ?? '')) . '> ';
}, $h)));
foreach ($vectors as $v) {
    $skipped = [];
    $html = Blocks::fromJson($v['blocks'], $skipped);
    $ok($html === $v['html'], 'как в браузере: ' . $v['name'] . ($html === $v['html'] ? '' : $diff($html, $v['html'])));
    $ok($skipped === $v['skipped'], 'пропущенные виды: ' . $v['name'] . ' — ' . json_encode($skipped, JSON_UNESCAPED_UNICODE)
        . ' вместо ' . json_encode($v['skipped'], JSON_UNESCAPED_UNICODE));
    // после очистки (Ted.fromBlocks = сборка + Ted.clean): контейнер в контейнере раскрывается в текст так же, как в браузере.
    // Сверяем состав блоков и текст, а не байты: браузер ставит переводы строк и разметку для сайта (itemscope), сервер — нет
    if (isset($v['cleaned'])) {
        $cleaned = $server->clean($html);
        $ok($shape($cleaned) === $shape($v['cleaned']), 'очистка как в браузере: ' . $v['name'] . ($shape($cleaned) === $shape($v['cleaned']) ? '' : $diff($shape($cleaned), $shape($v['cleaned']))));
    }
}

// --- пример из block.json каждого блока собирается без пропусков ---
foreach (Blocks::all() as $type => $def) {
    $ex = $def['jsonExample'] ?? null;
    if (!is_string($ex)) {
        continue;
    }
    $depth = 0;
    $end = 0;
    for ($i = 0, $n = strlen($ex); $i < $n; $i++) {
        $depth += $ex[$i] === '{' ? 1 : ($ex[$i] === '}' ? -1 : 0);
        if ($ex[$i] === '}' && $depth === 0) {
            $end = $i;
            break;
        }
    }
    $skipped = [];
    $html = Blocks::fromJson([json_decode(substr($ex, 0, $end + 1), true)], $skipped);
    $ok($skipped === [], 'jsonExample собирается на сервере (заглушка «https://…» — пустой блок, как в браузере): ' . $type);
}

// --- инструкция для агентов (docs/agents.md) называет каждый вид, который собирает сервер ---
$guide = (string) file_get_contents(dirname(__DIR__, 2) . '/docs/agents.md');
foreach (Blocks::all() as $type => $def) {
    if (!Blocks::getJsonBlock($type) || in_array($type, ['h3', 'h4', 'h5'], true)) {
        continue;   // h2–h6 в инструкции — одной строкой
    }
    $name = $def['jsonType'] ?? $type;
    $ok(str_contains($guide, '`' . $name . '`'), 'docs/agents.md описывает блок «' . $name . '»');
}
foreach (['html', 'markdown'] as $name) {
    $ok(str_contains($guide, '`' . $name . '`'), 'docs/agents.md описывает «' . $name . '»');
}
// --- статья целиком: сборка + очистка, набор поля, неизвестные виды ---
$ted = Config::fromArray([]);
$list = [
    ['type' => 'h2', 'text' => 'Раздел'],
    ['type' => 'p', 'text' => 'Текст'],
    ['type' => 'callout', 'title' => 'Важно', 'text' => 'Выноска'],
    ['type' => 'html', 'html' => '<p onclick="alert(1)">Опасный <script>alert(1)</script>атрибут</p><iframe src="https://evil.example/"></iframe>'],
    ['type' => 'нет такого'],
];
$skipped = [];
$full = $ted->fromJson($list, null, $skipped);
$ok($skipped === ['нет такого'], 'неизвестный вид — в $skipped');
$ok(str_contains($full, '<blockquote class="ted-callout">') && !str_contains($full, 'onclick') && !str_contains($full, '<script')
    && !str_contains($full, 'evil.example'), 'результат очищен: ' . $full);
$ok($full === $ted->clean(Blocks::fromJson($list)), 'fromJson = clean(Blocks::fromJson)');
$mini = $ted->fromJson($list, 'mini');
$ok(!str_contains($mini, 'ted-callout') && str_contains($mini, 'Важно') && str_contains($mini, 'Выноска'), 'набор mini: выноска — текстом, а не пропадает: ' . $mini);
$ok(Sanitizer::clean($mini) === $mini, 'набор: результат уже чистый');
$md = $ted->fromJson([['type' => 'markdown', 'text' => "## Глава\n\n- [x] готово\n\n> [!NOTE]\n> текст"]]);
$ok(str_contains($md, '<h3>Глава</h3>') && str_contains($md, 'ted-checklist') && str_contains($md, 'ted-callout'), 'markdown на сервере: ' . $md);
$ok($ted->fromJson('не список') === '' && $ted->fromJson([]) === '', 'не список — пустая статья');

echo "Сборка из JSON на сервере: проверок $checks, замечаний " . count($failures) . "\n";
foreach ($failures as $f) {
    echo "  ✗ $f\n";
}
exit($failures ? 1 : 0);
