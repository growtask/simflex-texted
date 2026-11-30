<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Цитата из JSON: { "type": "quote", "text": "…", "author": { "name", "role" } } — как fromJson в blockquote.js. */
final class BlockquoteJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $author = $block['author'] ?? null;
        $name = Json::get($author, 'name');
        $role = Json::get($author, 'role');
        $by = Json::truthy($name)
            ? '<p class="ted-author"><strong>' . Json::esc($name) . '</strong>' . (Json::truthy($role) ? '<br>' . Json::esc($role) : '') . '</p>'
            : '';
        return '<blockquote><p>' . Json::lines($block['text'] ?? null) . '</p>' . $by . '</blockquote>';
    }
}
