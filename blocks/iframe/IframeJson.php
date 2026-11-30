<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * iFrame из JSON: { "type": "iframe", "url": "https://…", "ratio": "16:9", "height": 600, "caption": "" } — как fromJson
 * в iframe.js (makeIframeBlock → serializeIframe). Без допустимого адреса (https, без логина и порта) блока нет.
 * Сайты из настроек (iframe.hosts) проверяет очистка (Config::fromJson).
 */
final class IframeJson implements JsonBlock
{
    private const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation';
    private const RATIOS = ['16:9', '4:3', '1:1', '21:9', '9:16'];

    public function fromJson(array $block, string $type, Json $json): string
    {
        $r = $block['ratio'] ?? null;
        $ratio = Json::trim(Json::str(Json::truthy($r) ? $r : ''));
        $ratio = in_array($ratio, self::RATIOS, true) ? $ratio : '';
        $u = $block['url'] ?? null;
        $src = Json::trim(Json::str(Json::truthy($u) ? $u : ''));
        if (!self::srcOk($src)) {
            return '';
        }
        $height = $ratio !== '' ? '' : self::height($block['height'] ?? null);
        $c = $block['caption'] ?? null;
        $caption = Json::trim((string) preg_replace('/[' . Json::WS . ']+/u', ' ', Json::str(Json::truthy($c) ? $c : '')));
        return '<figure class="ted-iframe"' . ($ratio !== '' ? ' data-ratio="' . $ratio . '"' : '') . '><iframe src="' . Json::escape($src) . '"'
            . ($height !== '' ? ' height="' . $height . '"' : '') . ' title="' . Json::escape($caption !== '' ? $caption : 'Встроенная страница')
            . '" loading="lazy" sandbox="' . self::SANDBOX . '" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
            . ($caption !== '' ? '<figcaption>' . Json::escape($caption) . '</figcaption>' : '') . '</figure>';
    }

    /** iframeSrcOk: https, есть сайт, без логина, пароля и порта, без пробелов и кавычек. */
    private static function srcOk(string $s): bool
    {
        if ($s === '' || preg_match('/[' . Json::WS . '<>"\'`]/u', $s) === 1) {
            return false;
        }
        $u = parse_url($s);
        if (!is_array($u)) {
            return false;
        }
        $port = $u['port'] ?? null;
        return strtolower($u['scheme'] ?? '') === 'https' && Json::hostname($s) !== '' && !isset($u['user']) && !isset($u['pass'])
            && ($port === null || $port === 443);
    }

    /** iframeHeight: целое число пикселей 120–2000, иначе пусто. */
    private static function height(mixed $v): string
    {
        $digits = (string) preg_replace('/[^0-9]/', '', Json::str(Json::truthy($v) ? $v : ''));
        $digits = ltrim($digits, '0');
        if ($digits === '') {
            return '';
        }
        $n = strlen($digits) > 6 ? 2000 : (int) $digits;
        return (string) min(2000, max(120, $n));
    }
}
