<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Заголовок из JSON: { "type": "h2", "text": "…", "anchor": "plan", "bg", "align" } — как fromJson в heading.js. */
final class HeadingJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $anchor = $block['anchor'] ?? null;
        $id = Json::truthy($anchor) && preg_match('/^[A-Za-z0-9_-]{1,64}$/D', Json::str($anchor)) === 1
            ? ' id="' . Json::str($anchor) . '"' : '';
        return '<' . $type . $id . Json::cls(Json::bg($block), Json::align($block)) . '>' . Json::lines($block['text'] ?? null)
            . '</' . $type . '>';
    }
}
