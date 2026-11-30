<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Абзац из JSON: { "type": "p", "text": "…", "bg": "gray", "align": "center" } — как fromJson в p.js. */
final class PJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        return '<p' . Json::cls(Json::bg($block), Json::align($block)) . '>' . Json::lines($block['text'] ?? null) . '</p>';
    }
}
