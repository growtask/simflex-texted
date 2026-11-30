<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Чек-лист из JSON: { "type": "checklist", "items": ["…", { "text": "…", "checked": true }] } — как fromJson в checklist.js. */
final class ChecklistJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $lis = '';
        foreach (Json::items($block['items'] ?? null) as $i) {
            $item = is_string($i) ? ['text' => $i] : $i;
            $lis .= '<li' . (Json::truthy(Json::get($item, 'checked')) ? ' class="ted-checked"' : '') . '>'
                . Json::lines(Json::get($item, 'text')) . '</li>';
        }
        return '<ul class="ted-checklist">' . $lis . '</ul>';
    }
}
