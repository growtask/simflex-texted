<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;
use Simflex\Texted\Sanitizer;

/**
 * Кнопка из JSON: { "type": "button", "buttons": [{ "text", "url", "newTab" }], "align": "center" } (до двух кнопок)
 * или баннер { "banner": { "title", "text" }, "buttons": [одна] } — как fromJson и buttonHTML в button.js.
 */
final class ButtonJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $banner = $block['banner'] ?? null;
        $list = $block['buttons'] ?? null;
        if (!Json::truthy($list)) {
            $list = [['text' => $block['text'] ?? null, 'url' => $block['url'] ?? null, 'newTab' => $block['newTab'] ?? null]];
        }
        $buttons = [];
        foreach (array_slice(Json::items($list), 0, Json::truthy($banner) ? 1 : 2) as $x) {
            $text = Json::get($x, 'text');
            $url = Json::get($x, 'url');
            $buttons[] = [
                'text' => Json::trim(Json::str(Json::truthy($text) ? $text : '')),
                'href' => Json::str(Json::truthy($url) ? $url : ''),
                'blank' => Json::truthy(Json::get($x, 'newTab')),
            ];
        }
        $title = Json::get($banner, 'title');
        $desc = Json::get($banner, 'text');
        $data = [
            'buttons' => $buttons,
            'banner' => Json::truthy($banner) ? [
                'title' => Json::trim(Json::str(Json::truthy($title) ? $title : '')),
                'desc' => Json::trim(Json::str(Json::truthy($desc) ? $desc : '')),
            ] : null,
            'align' => in_array($block['align'] ?? null, ['center', 'right'], true) ? $block['align'] : '',
        ];
        return self::html($data);
    }

    /** buttonHTML в button.js (без id). @param array{buttons: list<array{text: string, href: string, blank: bool}>, banner: ?array, align: string} $d */
    private static function html(array $d): string
    {
        $btns = [];
        foreach ($d['buttons'] as $i => $b) {
            if ($b['text'] === '') {
                continue;
            }
            $href = self::hrefOk($b['href']) ? ' href="' . Json::escape(Json::trim($b['href'])) . '"' : '';
            $blank = $b['blank'] ? ' target="_blank" rel="noopener"' : '';
            $btns[] = '<a class="ted-button__btn' . ($i === 1 ? ' ted-button__btn--secondary' : '') . '"' . $href . $blank . '>' . Json::escape($b['text']) . '</a>';
        }
        if ($d['banner']) {
            if ($d['banner']['title'] === '' && $d['banner']['desc'] === '' && !$btns) {
                return '';
            }
            $t = $d['banner']['title'] !== '' ? '<p class="ted-button__title">' . Json::escape($d['banner']['title']) . '</p>' : '';
            $s = $d['banner']['desc'] !== '' ? '<p class="ted-button__desc">' . Json::escape($d['banner']['desc']) . '</p>' : '';
            return '<div class="ted-button ted-button--banner"><div class="ted-button__text">' . $t . $s . '</div>' . implode('', $btns) . '</div>';
        }
        if (!$btns) {
            return '';
        }
        return '<div class="ted-button' . ($d['align'] !== '' ? ' ted-align-' . $d['align'] : '') . '">' . implode('', $btns) . '</div>';
    }

    /** buttonHrefOk в button.js: адрес по правилу urlOk, без пробелов, < > и кавычек. */
    private static function hrefOk(string $href): bool
    {
        $s = Json::trim($href);
        return $s !== '' && Sanitizer::urlOk($s, 'link') && preg_match('/[' . Json::WS . '<>"]/u', $s) !== 1;
    }
}
