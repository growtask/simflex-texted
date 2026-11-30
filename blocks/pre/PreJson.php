<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Код из JSON: { "type": "code", "lang": "php", "code": "…" } — как fromJson в pre.js. */
final class PreJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $lang = $block['lang'] ?? null;
        return '<pre' . (Json::truthy($lang) ? ' data-lang="' . Json::esc($lang) . '"' : '') . '><code>' . Json::esc($block['code'] ?? null)
            . '</code></pre>';
    }
}
