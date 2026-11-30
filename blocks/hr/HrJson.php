<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Линия из JSON: { "type": "hr" }; она же — «---» в Markdown (block.json → markdown). */
final class HrJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        return '<hr>';
    }
}
