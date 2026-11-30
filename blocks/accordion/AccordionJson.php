<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * Аккордеон из JSON: { "type": "accordion", "items": [{ "question": "…", "text": "…" | "blocks": […], "open": true }] }
 * — как fromJson в accordion.js; ответ — тем же списком блоков.
 */
final class AccordionJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $out = '';
        foreach (Json::items($block['items'] ?? null) as $i) {
            $out .= '<details class="ted-accordion__item"' . (Json::truthy(Json::get($i, 'open')) ? ' open' : '') . '>'
                . '<summary class="ted-accordion__q">' . Json::esc(Json::get($i, 'question')) . '</summary>'
                . '<div class="ted-accordion__a"><div class="ted-accordion__body">' . $json->children($i) . '</div></div></details>';
        }
        return '<div class="ted-accordion">' . $out . '</div>';
    }
}
