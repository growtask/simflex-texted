<?php

declare(strict_types=1);

/**
 * Серверная очистка HTML для сайтов не на PHP (Node.js, Python, Go…): те же правила, что TedSanitizer / Config::clean,
 * без второй копии белых списков. Сервер вызывает команду, отдаёт HTML на вход и берёт очищенный с выхода.
 *
 *   php vendor/simflex/texted/bin/clean.php [--preset=full] [--config=путь/ted.config.php] < статья.html > чистая.html
 *
 * --preset — набор поля (запрещённые блоки → текст), как Config::clean($html, $preset); без него — общая очистка.
 * --config — ted.config.php (сайты iFrame, свои наборы); без него — настройки по умолчанию.
 * Код выхода: 0 — готово, 2 — ошибка параметров или настроек (текст ошибки — в stderr). Только из консоли.
 */

use Simflex\Texted\Config;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

foreach ([dirname(__DIR__, 3) . '/autoload.php', dirname(__DIR__) . '/vendor/autoload.php', dirname(__DIR__) . '/tests/php/bootstrap.php'] as $autoload) {
    if (is_file($autoload)) {
        require_once $autoload;
        break;
    }
}

$options = getopt('', ['preset:', 'config:']);
$preset = isset($options['preset']) && is_string($options['preset']) ? $options['preset'] : null;
$configFile = isset($options['config']) && is_string($options['config']) ? $options['config'] : null;

try {
    if ($configFile !== null && !is_file($configFile)) {
        throw new RuntimeException("Нет файла настроек: $configFile");
    }
    $config = $configFile !== null ? Config::load($configFile) : Config::fromArray([]);
    $html = (string) stream_get_contents(STDIN);
    fwrite(STDOUT, $config->clean($html, $preset));
} catch (Throwable $e) {
    fwrite(STDERR, 'texted clean: ' . $e->getMessage() . "\n");
    exit(2);
}
