<?php

declare(strict_types=1);

namespace Simflex\Texted;

require __DIR__ . '/bootstrap.php';
// только из консоли (проверка 22.11): из браузера тест не запускается — не создаёт папок и не показывает пути на сайте
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

/** Ответ HTTPS в памяти. Регистрируется только в процессе этого теста. */
final class OpenGraphFixtureStream implements \IteratorAggregate
{
    public const HOST = 'fixture.example';
    public const IP = '198.51.100.7';
    public const GIF = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    public static array $requests = [];

    /** @var resource */
    public $context;
    private const BODY = '<title>Карточка для проверки</title>';
    private int $position = 0;
    private string $path;
    private string $body;

    public function stream_open(string $url, string $mode, int $options, ?string &$openedPath): bool
    {
        self::$requests[] = [$url, stream_context_get_options($this->context)];
        $this->path = (string)parse_url($url, PHP_URL_PATH);
        $this->body = $this->path === '/picture.gif' ? base64_decode(self::GIF) : self::BODY;
        return true;
    }

    public function stream_read(int $length): string
    {
        $chunk = substr($this->body, $this->position, $length);
        $this->position += strlen($chunk);
        return $chunk;
    }

    public function stream_eof(): bool
    {
        return $this->position >= strlen($this->body);
    }

    public function stream_set_option(int $option, int $arg1, int $arg2): bool
    {
        return $option === STREAM_OPTION_READ_TIMEOUT;
    }

    public function getIterator(): \Traversable
    {
        if ($this->path === '/redirect') {
            yield 'HTTP/1.1 302 Found';
            yield 'Location: /article?view=compact';
            return;
        }
        if ($this->path === '/private') {
            yield 'HTTP/1.1 302 Found';
            yield 'Location: https://another-fixture.example/article';
            return;
        }
        yield 'HTTP/1.1 200 OK';
        yield $this->path === '/picture.gif' ? 'Content-Type: image/gif' : 'Content-Type: text/html';
    }
}

// Разрешение имени для стенда без DNS-запросов.
function gethostbynamel(string $host): array|false
{
    return match ($host) {
        OpenGraphFixtureStream::HOST => [OpenGraphFixtureStream::IP],
        'another-fixture.example' => ['10.0.0.2'],
        default => false,
    };
}

function dns_get_record(string $host, int $type): array
{
    return [];
}

/**
 * Тест карточки ссылки (src/OpenGraph.php) без сети: разбор разметки OpenGraph и защита от запросов во внутреннюю сеть.
 * Запуск: php tests/php/test-opengraph.php
 */

$fail = [];
$count = 0;
$check = static function (bool $ok, string $what) use (&$fail, &$count): void {
    $count++;
    if (!$ok) {
        $fail[] = $what;
    }
};

$html = '<html><head><meta charset="utf-8"><title>Запасной заголовок</title>'
    . '<meta property="og:title" content="Весенняя &amp; коллекция">'
    . '<meta property="og:description" content="  Посмотрите   первые десять вещей. ">'
    . '<meta property="og:image" content="/img/a.jpg">'
    . '<meta property="og:site_name" content="Simflex Shop">'
    . '</head><body><script>alert(1)</script></body></html>';
$card = OpenGraph::parse($html, 'https://blog.example.com/spring/');
$check($card['title'] === 'Весенняя & коллекция', 'og:title с сущностью: ' . $card['title']);
$check($card['text'] === 'Посмотрите первые десять вещей.', 'пробелы в описании: ' . $card['text']);
$check($card['image'] === 'https://blog.example.com/img/a.jpg', 'картинка — абсолютный адрес: ' . $card['image']);
$check($card['site'] === 'Simflex Shop', 'og:site_name');
$check($card['url'] === 'https://blog.example.com/spring/', 'адрес страницы');

$plain = OpenGraph::parse('<title>Только заголовок</title><meta name="description" content="Описание">', 'https://www.site.example/x');
$check($plain['title'] === 'Только заголовок' && $plain['text'] === 'Описание' && $plain['site'] === 'site.example', 'без og: — title, description, домен');

// кодировка windows-1251 (заказчик 02.12: карточка auto.drom.ru показывала «ñêîí…»): из заголовка ответа, из <meta charset>
// (libxml не должен перекодировать второй раз) и без объявления; своя таблица = iconv
$ru = 'Продажа автомобилей — «Дром» №1';
$cp = (string) @iconv('UTF-8', 'windows-1251', $ru);
$page = static fn(string $meta) => $meta . '<title>x</title><meta property="og:title" content="' . $cp . '">';
$check(OpenGraph::parse($page(''), 'https://auto.drom.ru/', 'text/html; charset=windows-1251')['title'] === $ru, 'windows-1251 из заголовка ответа');
$check(OpenGraph::parse($page('<meta charset="windows-1251">'), 'https://auto.drom.ru/')['title'] === $ru, 'windows-1251 из <meta charset>');
$check(OpenGraph::parse($page('<meta http-equiv="Content-Type" content="text/html; charset=windows-1251">'), 'https://auto.drom.ru/')['title'] === $ru, 'windows-1251 из http-equiv');
$check(OpenGraph::parse($page(''), 'https://auto.drom.ru/')['title'] === $ru, 'без объявления, не UTF-8 — windows-1251');
$check(OpenGraph::parse('<meta charset="windows-1251"><meta property="og:title" content="' . $ru . '">', 'https://a.example/', 'text/html; charset=utf-8')['title'] === $ru, 'заголовок ответа utf-8 важнее meta');
$all = '';
for ($i = 0; $i < 256; $i++) {
    if ($i !== 0x98) {
        $all .= chr($i);
    }
}
$conv = new \ReflectionMethod(OpenGraph::class, 'cp1251');
$check($conv->invoke(null, $all) === (string) iconv('windows-1251', 'UTF-8', $all), 'своя таблица windows-1251 = iconv');
$bad = OpenGraph::parse('<meta property="og:image" content="javascript:alert(1)"><meta property="og:url" content="javascript:alert(1)">', 'https://a.example/');
$check($bad['image'] === '' && $bad['url'] === 'https://a.example/', 'javascript: в og:image и og:url отброшен');

foreach (['http://127.0.0.1/', 'http://localhost/', 'http://10.0.0.5/', 'http://192.168.1.1/', 'http://169.254.169.254/latest/meta-data/', 'http://[::1]/', 'file:///etc/passwd', 'ftp://example.com/', 'https://user:pass@example.com/', 'https://example.com:8080/', 'http://0.0.0.0/', 'http://100.64.0.1/', 'gopher://example.com/', 'http://[0064:ff9b:0000::7f00:1]/', 'http://[::7f00:1]/', 'http://[fec0::1]/', 'http://224.0.0.1/', 'http://192.0.0.8/', 'http://[2001:0::1]/'] as $u) {
    $check(!OpenGraph::isAllowedUrl($u), "запрещён адрес $u");
}
$check(OpenGraph::isAllowedUrl('https://93.184.215.14/'), 'публичный IP разрешён');

// этап 3: закрепление проверенного адреса (против подмены DNS между проверкой и запросом)
foreach (['http://[::ffff:127.0.0.1]/', 'http://[::ffff:7f00:1]/', 'http://[64:ff9b::7f00:1]/', 'http://[2002:7f00:1::]/', 'http://[fd00::1]/', 'http://[fe80::1]/', 'http://127.1/', 'http://2130706433/', 'http://0x7f.0.0.1/', 'https://a.localhost/', 'https://printer.local/', 'https://db.internal/', 'https://example.com:444/'] as $u) {
    $check(!OpenGraph::isAllowedUrl($u), "запрещён адрес $u");
}
$t = OpenGraph::resolve('https://93.184.215.14/a/b?c=1&d=2');
$check($t !== null && $t['ips'] === ['93.184.215.14'] && $t['path'] === '/a/b?c=1&d=2' && $t['port'] === 443, 'resolve: адрес, путь с запросом, порт');
$pin = OpenGraph::getPinnedTarget(['scheme' => 'https', 'host' => 'example.com', 'port' => 443, 'path' => '/x?y=1', 'ips' => ['93.184.215.14', '1.1.1.1']]);
$check($pin === ['url' => 'https://93.184.215.14/x?y=1', 'host' => 'example.com', 'peer' => 'example.com'], 'запрос идёт на проверенный IP, Host и сертификат — исходного сайта: ' . json_encode($pin));
$pin6 = OpenGraph::getPinnedTarget(['scheme' => 'http', 'host' => 'example.com', 'port' => 80, 'path' => '/', 'ips' => ['2606:2800:220:1::1']]);
$check($pin6['url'] === 'http://[2606:2800:220:1::1]/', 'IPv6 в квадратных скобках: ' . $pin6['url']);

$originalWrappers = array_intersect(['http', 'https'], stream_get_wrappers());
foreach ($originalWrappers as $wrapper) {
    stream_wrapper_unregister($wrapper);
}
try {
    if (!stream_wrapper_register('https', OpenGraphFixtureStream::class)) {
        throw new \RuntimeException('Не удалось подключить тестовый транспорт');
    }
    $originalUrl = 'https://' . OpenGraphFixtureStream::HOST . '/article?view=compact';
    $card = OpenGraph::fetch($originalUrl);
    $check($card['title'] === 'Карточка для проверки' && $card['url'] === $originalUrl, 'Карточка разбирается из ответа транспорта');
    [$requestedUrl, $options] = OpenGraphFixtureStream::$requests[0] ?? ['', []];
    $check(count(OpenGraphFixtureStream::$requests) === 1
        && $requestedUrl === 'https://' . OpenGraphFixtureStream::IP . '/article?view=compact', 'Транспорт получает проверенный IP и исходный путь');
    $headers = explode("\r\n", $options['http']['header'] ?? '');
    $check(in_array('Host: ' . OpenGraphFixtureStream::HOST, $headers, true), 'Заголовок Host сохраняет имя сайта');
    $check(($options['ssl']['peer_name'] ?? null) === OpenGraphFixtureStream::HOST
        && ($options['ssl']['verify_peer'] ?? false) && ($options['ssl']['verify_peer_name'] ?? false), 'Сертификат проверяется по имени сайта');
    $check(($options['http']['follow_location'] ?? null) === 0, 'Автоматические перенаправления транспорта выключены');

    OpenGraphFixtureStream::$requests = [];
    $redirected = OpenGraph::fetch('https://' . OpenGraphFixtureStream::HOST . '/redirect');
    $check($redirected['url'] === $originalUrl, 'Относительное перенаправление использует имя исходного сайта');
    $check(array_column(OpenGraphFixtureStream::$requests, 0) === [
        'https://' . OpenGraphFixtureStream::IP . '/redirect',
        'https://' . OpenGraphFixtureStream::IP . '/article?view=compact',
    ], 'Каждый переход выполняется транспортом по проверенному адресу');

    OpenGraphFixtureStream::$requests = [];
    try {
        OpenGraph::fetch('https://' . OpenGraphFixtureStream::HOST . '/private');
        $check(false, 'Перенаправление на адрес вне публичной сети должно быть отклонено');
    } catch (\RuntimeException $exception) {
        $check($exception->getMessage() === 'Адрес недоступен', 'Адрес перенаправления проверяется повторно');
    }
    $check(array_column(OpenGraphFixtureStream::$requests, 0) === [
        'https://' . OpenGraphFixtureStream::IP . '/private',
    ], 'К отклонённому адресу транспорт не обращается');

    $mediaRoot = sys_get_temp_dir() . '/ted-fetch-' . bin2hex(random_bytes(6));
    mkdir($mediaRoot);
    $mediaFile = $mediaRoot . '/images/article/picture.gif';
    try {
        $source = 'https://' . OpenGraphFixtureStream::HOST . '/picture.gif';
        $stored = (new MediaStorage($mediaRoot, ffmpeg: false))->storeFromUrl($source, '/article');
        $check($stored['url'] === '/uf/images/article/picture.gif' && $stored['source'] === $source, 'Картинка по ссылке получает адрес текущей страницы');
        $check(is_file($mediaFile) && file_get_contents($mediaFile) === base64_decode(OpenGraphFixtureStream::GIF), 'Файл содержит полученные через транспорт данные');
    } finally {
        if (is_file($mediaFile)) {
            unlink($mediaFile);
        }
        foreach (['/images/article', '/images', ''] as $directory) {
            if (is_dir($mediaRoot . $directory)) {
                rmdir($mediaRoot . $directory);
            }
        }
    }
} catch (\Throwable $exception) {
    $check(false, 'Запрос карточки через тестовый транспорт: ' . $exception->getMessage());
} finally {
    stream_wrapper_unregister('https');
    foreach ($originalWrappers as $wrapper) {
        stream_wrapper_restore($wrapper);
    }
}

printf("Карточка ссылки: проверок %d, замечаний %d\n", $count, count($fail));
foreach ($fail as $f) {
    echo "  ✗ $f\n";
}
exit($fail ? 1 : 0);
