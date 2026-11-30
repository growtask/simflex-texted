<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Список из JSON: { "type": "ul" | "ol", "items": ["…", "…"] } — как fromJson в list.js. */
final class ListJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $lis = '';
        foreach (Json::items($block['items'] ?? null) as $t) {
            $lis .= '<li>' . Json::lines($t) . '</li>';
        }
        return '<' . $type . '>' . $lis . '</' . $type . '>';
    }
}
