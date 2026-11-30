<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Содержание из JSON: { "type": "toc", "title": "…", "items": [{ "text": "…", "anchor": "plan" }], "bg" } — как fromJson в toc.js. */
final class TocJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $items = '';
        foreach (Json::items($block['items'] ?? null) as $i) {
            $anchor = Json::get($i, 'anchor');
            $a = Json::str(Json::truthy($anchor) ? $anchor : '');
            if (!Json::truthy($i) || preg_match('/^[A-Za-z0-9_-]{1,64}$/D', $a) !== 1) {
                continue;
            }
            $items .= '<li><a href="#' . $a . '">' . Json::esc(Json::get($i, 'text')) . '</a></li>';
        }
        $bg = Json::bg($block);
        $title = array_key_exists('title', $block) && $block['title'] !== null ? $block['title'] : 'Содержание';
        return '<nav class="ted-toc' . ($bg !== '' ? ' ' . $bg : '') . '"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div>'
            . '<div class="ted-toc__panel"><p class="ted-toc__title">' . Json::esc($title) . '</p><ul class="ted-toc__list">' . $items
            . '</ul></div></nav>';
    }
}
