<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Факты из JSON: { "type": "facts", "items": [{ "value": "24/7", "label": "…" }] } — как fromJson в facts.js. */
final class FactsJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $lis = '';
        foreach (Json::items($block['items'] ?? null) as $i) {
            $lis .= '<li><strong>' . Json::esc(Json::get($i, 'value')) . '</strong><br>' . Json::lines(Json::get($i, 'label')) . '</li>';
        }
        return '<ul class="ted-facts">' . $lis . '</ul>';
    }
}
