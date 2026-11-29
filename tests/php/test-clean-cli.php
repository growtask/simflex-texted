<?php

declare(strict_types=1);

use Simflex\Texted\Config;

require __DIR__ . '/bootstrap.php';
require dirname(__DIR__, 2) . '/bin/lib.php';
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

// Очистка из консоли для серверов не на PHP (bin/clean.php, 29.11): php tests/php/test-clean-cli.php — код выхода 0,
// если команда отдаёт ровно то же, что Config::clean (векторы XSS из tests/security-vectors.json и набор поля),
// а ошибки (нет набора, нет файла настроек) — кодом 2 с понятным текстом.

$fails = [];
$count = 0;
$ok = static function (bool $cond, string $name, string $detail = '') use (&$fails, &$count): void {
    $count++;
    if (!$cond) {
        $fails[] = $name . ($detail !== '' ? "\n      " . $detail : '');
    }
};

$root = dirname(__DIR__, 2);
$run = static function (string $html, array $args = []) use ($root): array {
    $process = proc_open([PHP_BINARY, ...\Simflex\Texted\Tools\getPhpArgs(['mbstring']), $root . '/bin/clean.php', ...$args],
        [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
    fwrite($pipes[0], $html);
    fclose($pipes[0]);
    $out = (string) stream_get_contents($pipes[1]);
    $err = (string) stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    return [proc_close($process), $out, $err];
};

$config = Config::fromArray([]);
$vectors = json_decode((string) file_get_contents($root . '/tests/security-vectors.json'), true);
// все векторы одним запуском на каждый — медленно; берём каждый пятый и последние (новые) — правила те же, что в test-sanitize
$sample = array_merge(array_values(array_filter($vectors, static fn($v, $i) => $i % 5 === 0, ARRAY_FILTER_USE_BOTH)), array_slice($vectors, -3));
foreach ($sample as $i => $html) {
    [$code, $out] = $run($html);
    $ok($code === 0 && $out === $config->clean($html), "вектор $i: как Config::clean", mb_substr($html, 0, 80));
}

[$code, $out] = $run('<h2>Заголовок</h2><p>текст</p><table><tr><td>1</td></tr></table>', ['--preset=text']);
$ok($code === 0 && $out === $config->clean('<h2>Заголовок</h2><p>текст</p><table><tr><td>1</td></tr></table>', 'text'), 'набор поля (--preset=text)', $out);
[$code, , $err] = $run('<p>x</p>', ['--preset=nope']);
$ok($code === 2 && str_contains($err, 'Нет набора'), 'неизвестный набор — код 2 и текст ошибки', $err);
[$code, , $err] = $run('<p>x</p>', ['--config=' . $root . '/нет-такого.php']);
$ok($code === 2 && str_contains($err, 'Нет файла настроек'), 'нет файла настроек — код 2', $err);

echo 'Очистка из консоли (bin/clean.php): проверок ' . $count . ', замечаний ' . count($fails) . PHP_EOL;
foreach ($fails as $f) {
    echo '  ✗ ' . $f . PHP_EOL;
}
exit($fails ? 1 : 0);
