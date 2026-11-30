<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Колонки из JSON: { "type": "columns", "columns": [{ "text": "…" | "blocks": […] }, …] } (2–4) — как fromJson в columns.js. */
final class ColumnsJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $cols = array_slice(Json::items($block['columns'] ?? null), 0, 4);
        while (count($cols) < 2) {
            $cols[] = [];
        }
        $out = '';
        foreach ($cols as $c) {
            $out .= '<div class="ted-columns__col">' . $json->children($c) . '</div>';
        }
        return '<div class="ted-columns ted-columns--' . count($cols) . '">' . $out . '</div>';
    }
}
