<?php

declare(strict_types=1);

namespace Simflex\Texted;

/**
 * Блок, который принимает выноску Markdown «> [!NOTE] Заголовок» — пара к fromMarkdownAlert блока в браузере.
 * Нет такого блока — выноска становится обычной цитатой с жирным заголовком (как в браузере).
 */
interface MarkdownAlert
{
    /**
     * @param string $titleHtml заголовок выноски, уже разобранный как строка Markdown
     * @param string $bodyHtml текст выноски, уже собранный в HTML блоков
     */
    public function fromMarkdownAlert(string $titleHtml, string $bodyHtml): string;
}
