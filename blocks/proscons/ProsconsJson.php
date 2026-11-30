<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/** Плюсы и минусы из JSON: { "type": "proscons", "pros": { "title", "items" }, "cons": { … } } — как fromJson в proscons.js. */
final class ProsconsJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $card = static function (mixed $c, string $name, string $title): string {
            $t = Json::get($c, 'title');
            $lis = '';
            foreach (Json::items(Json::get($c, 'items')) as $x) {
                $lis .= '<li>' . Json::lines($x) . '</li>';
            }
            return '<li class="ted-' . $name . '"><strong>' . Json::esc(Json::truthy($t) ? $t : $title) . '</strong><ul>' . $lis . '</ul></li>';
        };
        return '<ul class="ted-proscons">' . $card($block['pros'] ?? null, 'pros', 'Плюсы') . $card($block['cons'] ?? null, 'cons', 'Минусы') . '</ul>';
    }
}
