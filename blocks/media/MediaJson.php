<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * Медиа из JSON — как MEDIA_JSON в media.js. Адреса — уже загруженных файлов (/uf/…) или площадок видео;
 * сборка ничего не скачивает. Виды:
 *   { "type": "image", "url", "alt", "caption" }; { "type": "gallery", "items": [{ "url", "alt", "caption" }], "caption" };
 *   { "type": "video", "url", "embed", "name" }; { "type": "audio", "url", "caption" }; { "type": "file", "url", "name" | "items" }.
 */
final class MediaJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $cap = static fn (mixed $o): string => Json::truthy(Json::get($o, 'caption')) ? '<figcaption>' . Json::esc(Json::get($o, 'caption')) . '</figcaption>' : '';
        $img = static fn (mixed $o): string => '<img src="' . Json::esc(Json::get($o, 'url')) . '" alt="' . Json::esc(Json::get($o, 'alt'))
            . '" loading="lazy" decoding="async">';
        switch ($type) {
            case 'image':
                return '<figure class="ted-media ted-media--image">' . $img($block) . $cap($block) . '</figure>';
            case 'gallery':
                $tiles = '';
                foreach (Json::items($block['items'] ?? null) as $i) {
                    $tiles .= '<figure>' . $img($i) . $cap($i) . '</figure>';
                }
                return '<figure class="ted-media ted-media--gallery">' . $tiles . $cap($block) . '</figure>';
            case 'video':
                $embed = $block['embed'] ?? null;
                $name = $block['name'] ?? null;
                return '<figure class="ted-media ted-media--video"><a href="' . Json::esc($block['url'] ?? null) . '" data-ted-video="'
                    . Json::esc(Json::truthy($embed) ? $embed : ($block['url'] ?? null)) . '">' . Json::esc(Json::truthy($name) ? $name : 'Смотреть видео')
                    . '</a></figure>';
            case 'audio':
                return '<figure class="ted-media ted-media--audio"><audio src="' . Json::esc($block['url'] ?? null) . '" controls preload="metadata"></audio>'
                    . $cap($block) . '</figure>';
            case 'file':
                $items = $block['items'] ?? null;
                $links = '';
                foreach (Json::truthy($items) ? Json::items($items) : [$block] as $i) {
                    $name = Json::get($i, 'name');
                    $links .= '<a href="' . Json::esc(Json::get($i, 'url')) . '" download="">' . Json::esc(Json::truthy($name) ? $name : 'Скачать файл') . '</a>';
                }
                return '<figure class="ted-media ted-media--file">' . $links . '</figure>';
        }
        return '';
    }
}
