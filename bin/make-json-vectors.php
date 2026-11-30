<?php

declare(strict_types=1);

/**
 * Пересобрать tests/json/vectors.json — общие примеры «JSON → HTML» для браузера и PHP.
 *
 *   php bin/make-json-vectors.php
 *
 * Страница tests/json/make-vectors.html собирает в браузере (blocksToHtml) описания из tests/json/cases.json и jsonExample
 * всех блоков. PHP (Blocks::fromJson) обязан давать тот же HTML байт в байт — это проверяет tests/php/test-json.php.
 * Пересобирать, когда меняется сборка блока из JSON (fromJson в blocks/<тип>/<тип>.js — и <Тип>Json.php рядом).
 */

namespace Simflex\Texted\Tools;

require __DIR__ . '/lib.php';

useUtf8Console();
$browser = findBrowser();
if ($browser === null) {
    echo "Не найден Chrome, Chromium или Edge (укажите путь в TED_BROWSER)\n";
    exit(2);
}
$port = getFreePort(8181);
$server = startServer($port, getRoot() . '/bin/serve.php');
try {
    $dom = dumpDom($browser, "http://127.0.0.1:$port/tests/json/make-vectors.html", 60000);
} finally {
    stopProcess($server);
}
if (!preg_match('~<pre id="out">(.*?)</pre>~s', $dom, $m) || $m[1] === '…') {
    echo "Страница не собрала примеры\n";
    exit(1);
}
$json = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
json_decode($json, flags: JSON_THROW_ON_ERROR);   // проверка, что это JSON
$file = getRoot() . '/tests/json/vectors.json';
file_put_contents($file, $json . "\n");
echo "Записано: $file\n";
