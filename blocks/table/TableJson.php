<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * Таблица из JSON: { "type": "table", "rows": [["Тариф", "Цена"], ["Базовый", { "text": "990", "formula": "=B2" }]],
 * "head": true, "plain": false, "caption": "" } — как fromJson в table.js.
 */
final class TableJson implements JsonBlock
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        $rows = array_values(array_filter(Json::items($block['rows'] ?? null), [Json::class, 'isList']));
        $cols = max(1, ...array_map('count', $rows ?: [[]]));
        $cell = static function (mixed $c, string $tag): string {
            $o = is_array($c) ? $c : ['text' => $c];
            $formula = Json::get($o, 'formula');
            $f = is_string($formula) && str_starts_with($formula, '=') ? ' data-formula="' . Json::esc($formula) . '"' : '';
            $text = Json::get($o, 'text');
            return '<' . $tag . $f . '>' . Json::lines($text ?? '') . '</' . $tag . '>';
        };
        $pad = static fn (array $r): array => array_merge($r, array_fill(0, $cols - count($r), ''));
        $head = ($block['head'] ?? null) !== false && $rows;
        $thead = '';
        if ($head) {
            $thead = '<thead><tr>' . implode('', array_map(static fn (mixed $c): string => $cell($c, 'th'), $pad($rows[0]))) . '</tr></thead>';
        }
        $body = '';
        foreach ($head ? array_slice($rows, 1) : $rows as $r) {
            $body .= '<tr>' . implode('', array_map(static fn (mixed $c): string => $cell($c, 'td'), $pad($r))) . '</tr>';
        }
        $caption = $block['caption'] ?? null;
        return '<figure class="ted-table' . (Json::truthy($block['plain'] ?? null) ? ' ted-table--plain' : '') . '"><div class="ted-table__wrap">'
            . '<table data-cols="' . $cols . '">' . $thead . '<tbody>' . $body . '</tbody></table></div>'
            . (Json::truthy($caption) ? '<figcaption>' . Json::esc($caption) . '</figcaption>' : '') . '</figure>';
    }
}
