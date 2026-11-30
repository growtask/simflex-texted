<?php

declare(strict_types=1);

namespace Simflex\Texted;

/**
 * Сборка блока из описания JSON на сервере — пара к fromJson блока в браузере (blocks/<тип>/<тип>.js).
 *
 * Класс Simflex\Texted\Blocks\<Тип>Json в папке блока (blocks/<тип>/<Тип>Json.php): ядро блоков не знает,
 * реестр (Blocks::getJsonBlock) находит класс по папке. Результат — тот же HTML, что даёт браузер, байт в байт
 * (общие примеры tests/json/vectors.json); дальше он всё равно проходит очистку (Config::fromJson).
 */
interface JsonBlock
{
    /**
     * @param array<string, mixed> $block описание блока ({ "type": "h2", "text": "…" })
     * @param string $type вид блока из реестра (для семейства — вариант: h2, ul, image…)
     * @param Json $json правила сборки, общие для всех блоков (экранирование, фон, вложенные блоки)
     */
    public function fromJson(array $block, string $type, Json $json): string;
}
