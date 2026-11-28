<?php

declare(strict_types=1);

// Проверка демо файлового менеджера (bin/demo/fm-demo.php) с настоящим пакетом simflex-file-manager: загрузчик демо
// находит классы пакета без composer, корень и вложенная папка отдают файлы, выход из корня — отказ.
// Пакет не найден — проверка пропускается.
// Папка пакета: переменная TED_DEMO_FILE_MANAGER, vendor/simflex/file-manager (composer install) или
// «Документы\GitHub\simflex-file-manager» (как bin/demo.php).

$package = getenv('TED_DEMO_FILE_MANAGER') ?: '';
if ($package === '') {
    $home = getenv('USERPROFILE') ?: (getenv('HOME') ?: '');
    $candidates = [
        dirname(__DIR__, 2) . '/vendor/simflex/file-manager',   // composer install (require-dev)
        $home . '/OneDrive/Документы/GitHub/simflex-file-manager',
        $home . '/Documents/GitHub/simflex-file-manager',
    ];
    foreach ($candidates as $dir) {
        if (is_file($dir . '/src/FileManager/Manager.php')) {
            $package = $dir;
            break;
        }
    }
}
if ($package === '' || !is_file($package . '/src/FileManager/Manager.php')) {
    echo "  Файловый менеджер не найден — пропущено\n";
    exit(0);
}

require_once dirname(__DIR__, 2) . '/bin/demo/fm-demo.php';
ted_demo_load_file_manager(realpath($package . '/src'));
if (!class_exists(\Simflex\FileManager\Request::class)) {
    echo "  Старая версия файлового менеджера (нет Simflex\\FileManager\\Request) — пропущено\n";
    exit(0);
}

$root = sys_get_temp_dir() . '/ted-fm-demo-' . bin2hex(random_bytes(4));
mkdir($root . '/images/company', 0775, true);
file_put_contents($root . '/top.txt', 'a');
file_put_contents($root . '/images/company/pic.txt', 'b');

$failed = 0;
$check = static function (string $name, bool $ok) use (&$failed): void {
    echo ($ok ? '  ✓ ' : '  ✗ ') . $name . "\n";
    if (!$ok) {
        $failed++;
    }
};
$call = static function (string $method, string $path) use ($root): array {
    $request = new \Simflex\FileManager\Request(['method' => $method, 'path' => $path]);
    [, $body] = (new \Simflex\FileManager\Manager($root, static fn(): bool => true, null, $request))->process();
    return $body;
};
$names = static fn(array $json): array => array_column($json['items'] ?? [], 'name');

try {
    $check('корень: файлы видны', in_array('top.txt', $names($call('getFileList', '/')), true));
    $check('вложенная папка: файлы видны', in_array('pic.txt', $names($call('getFileList', '/images/company')), true));
    $check('дерево папок', in_array('images', $names($call('getTree', '')), true));
    $out = $call('getFileList', '/../');
    $check('выход из корня — отказ', ($out['error']['code'] ?? 0) !== 0 && !isset($out['items']));
} finally {
    @unlink($root . '/images/company/pic.txt');
    @rmdir($root . '/images/company');
    @rmdir($root . '/images');
    @unlink($root . '/top.txt');
    @rmdir($root);
}
exit($failed ? 1 : 0);
