<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Вкладки из JSON: { "type": "tabs", "items": [{ "title": "…", "text": "…" | "blocks": […] }] } — как fromJson в tabs.js. */
final class TabsJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $out = '';
        foreach (Json::items($block['items'] ?? null) as $t) {
            $out .= '<div class="ted-tabs__panel"><p class="ted-tabs__title">' . Json::esc(Json::get($t, 'title')) . '</p>'
                . '<div class="ted-tabs__body">' . $json->children($t) . '</div></div>';
        }
        return '<div class="ted-tabs">' . $out . '</div>';
    }
}
