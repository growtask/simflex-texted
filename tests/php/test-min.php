<?php

declare(strict_types=1);

// только из консоли: из браузера тест не запускается
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

// Сжатые файлы и урезанный шрифт (29.11): php tests/php/test-min.php — код выхода 0, если всё в порядке.
// - dist/ted.min.js, ted.min.css, content.min.js не отстали от сборки: sha256 в первой строке = sha256 исходного
//   без первой строки (bin/minify.mjs → sourceHash). Отстали — npm install, затем php bin/build.php.
// - resources/fonts/InterVariable-core.woff2 есть, unicode-range в resources/css/fonts.css = CORE_RANGES из bin/font-subset.mjs.

$root = dirname(__DIR__, 2);
$fails = [];
$count = 0;
$ok = static function (bool $cond, string $name) use (&$fails, &$count): void {
    $count++;
    if (!$cond) {
        $fails[] = $name;
    }
};

$sourceHash = static function (string $text): string {
    $lf = str_replace("\r\n", "\n", $text);
    $pos = strpos($lf, "\n");
    return hash('sha256', $pos === false ? '' : substr($lf, $pos + 1));
};
foreach (['ted.js' => 'ted.min.js', 'ted.css' => 'ted.min.css', 'content.js' => 'content.min.js', 'ted.docx.js' => 'ted.docx.min.js'] as $from => $to) {
    $min = (string) @file_get_contents("$root/dist/$to");
    $ok($min !== '', "dist/$to есть (npm install, затем php bin/build.php)");
    $sha = preg_match('~\A/\*! texted [\d.]* ' . preg_quote($from, '~') . ' sha256:([0-9a-f]{64}) \*/~', $min, $m) ? $m[1] : '';
    $ok($sha !== '' && $sha === $sourceHash((string) file_get_contents("$root/dist/$from")), "dist/$to не отстал от dist/$from (npm install, затем php bin/build.php)");
}

$ok(is_file("$root/resources/fonts/InterVariable-core.woff2") && is_file("$root/dist/fonts/InterVariable-core.woff2"), 'InterVariable-core.woff2 в resources/fonts и dist/fonts (node bin/font-subset.mjs)');
$script = (string) file_get_contents("$root/bin/font-subset.mjs");
$ranges = [];
if (preg_match('~CORE_RANGES = \[(.*?)\n\];~s', $script, $m)) {
    preg_match_all('~\[0x([0-9a-f]+), 0x([0-9a-f]+)\]~i', $m[1], $pairs, PREG_SET_ORDER);
    foreach ($pairs as [, $a, $b]) {
        $a = strtoupper(str_pad(ltrim($a, '0') ?: '0', 4, '0', STR_PAD_LEFT));
        $b = strtoupper(str_pad(ltrim($b, '0') ?: '0', 4, '0', STR_PAD_LEFT));
        $ranges[] = $a === $b ? "U+$a" : "U+$a-$b";
    }
}
$fonts = (string) file_get_contents("$root/resources/css/fonts.css");
$ok($ranges !== [] && preg_match('~url\("\.\./fonts/InterVariable-core\.woff2"\)[^}]*unicode-range: ([^;]+);~s', $fonts, $m) === 1 && trim($m[1]) === implode(', ', $ranges),
    'unicode-range у InterVariable-core в fonts.css = CORE_RANGES в bin/font-subset.mjs');
// полный файл — только символы вне core: иначе браузер качал бы его на любой странице
$ok(preg_match('~url\("\.\./fonts/InterVariable\.woff2"\)[^}]*unicode-range: U\+0180~s', $fonts) === 1,
    'у полного InterVariable.woff2 свой unicode-range без латиницы и кириллицы core (node bin/font-subset.mjs)');

echo 'Сжатые файлы и шрифт: проверок ' . $count . ', замечаний ' . count($fails) . PHP_EOL;
foreach ($fails as $f) {
    echo '  ✗ ' . $f . PHP_EOL;
}
exit($fails ? 1 : 0);
