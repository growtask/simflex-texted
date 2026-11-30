<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;
use Simflex\Texted\MarkdownAlert;

/**
 * Выноска из JSON: { "type": "callout", "title": "…", "text": "…" } — как fromJson в callout.js;
 * из Markdown «> [!NOTE] Заголовок» — как fromMarkdownAlert.
 */
final class CalloutJson implements JsonBlock, MarkdownAlert
{
    public function fromJson(array $block, string $type, Json $json): string
    {
        return '<blockquote class="ted-callout"><p><strong>' . Json::esc($block['title'] ?? null) . '</strong></p><p>'
            . Json::lines($block['text'] ?? null) . '</p></blockquote>';
    }

    public function fromMarkdownAlert(string $titleHtml, string $bodyHtml): string
    {
        return '<blockquote class="ted-callout"><p><strong>' . $titleHtml . '</strong></p>' . $bodyHtml . '</blockquote>';
    }
}
