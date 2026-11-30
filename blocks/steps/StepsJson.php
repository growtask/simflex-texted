<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Шаги из JSON: { "type": "steps", "items": [{ "title": "…", "text": "…" }] } — как fromJson в steps.js. */
final class StepsJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $lis = '';
        foreach (Json::items($block['items'] ?? null) as $i) {
            $lis .= '<li><strong>' . Json::esc(Json::get($i, 'title')) . '</strong><br>' . Json::lines(Json::get($i, 'text')) . '</li>';
        }
        return '<ol class="ted-steps">' . $lis . '</ol>';
    }
}
