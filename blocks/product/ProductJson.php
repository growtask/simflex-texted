<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * Товар из JSON: { "type": "product", "name", "price": 12900 | "12 900 ₽", "oldPrice", "image", "url", "id" } — как fromJson
 * в product.js (productData → productHTML). Без id — карточка вручную (кнопка «Перейти»), с id — товар каталога CMS.
 */
final class ProductJson implements JsonBlock
{
    /** Неразрывный пробел: разделитель тысяч и пробел перед «₽», как Intl.NumberFormat('ru-RU') в браузере. */
    private const NBSP = "\u{00A0}";

    public function fromJson(array $raw, string $type, Json $json): string
    {
        $d = self::data(array_merge($raw, ['manual' => !Json::truthy($raw['id'] ?? null)]));
        if ($d['name'] === '' && $d['price'] === '') {
            return '';
        }
        $attrs = $d['id'] !== '' ? ' data-ted-product="' . Json::escape($d['id']) . '"' : '';
        $img = $d['image'] !== '' ? '<img class="ted-product__img" src="' . Json::escape($d['image']) . '" alt="">' : '<span class="ted-product__img"></span>';
        $name = '<p class="ted-product__name">' . Json::escape($d['name']) . '</p>';
        $price = '<p class="ted-product__price"><span class="ted-product__now">' . Json::escape($d['price']) . '</span>'
            . ($d['old'] !== '' ? '<s class="ted-product__old">' . Json::escape($d['old']) . '</s>' : '') . '</p>';
        $external = preg_match('/^https?:/i', $d['url']) === 1;
        $href = $d['url'] !== '' ? ' href="' . Json::escape($d['url']) . '"' . ($external && $d['manual'] ? ' target="_blank" rel="noopener"' : '') : '';
        $btn = '<a class="ted-product__btn"' . $href . ($d['id'] !== '' ? ' data-ted-cart="' . Json::escape($d['id']) . '"' : '') . '>'
            . ($d['manual'] ? 'Перейти' : 'В корзину') . '</a>';
        return '<div class="ted-product"' . $attrs . '>' . $img . '<div class="ted-product__text">' . $name . $price . '</div>' . $btn . '</div>';
    }

    /** productData в product.js. @param array<string, mixed> $raw */
    private static function data(array $raw): array
    {
        $id = $raw['id'] ?? null;
        $manual = Json::truthy($raw['manual'] ?? null) || $id === null || $id === '';
        $price = self::price($raw['price'] ?? null);
        $old = self::price($raw['oldPrice'] ?? $raw['old'] ?? null);
        if ($old !== '' && $price !== '' && self::num($old) <= self::num($price)) {
            $old = '';   // скидки нет — старую цену не показываем
        }
        return [
            'id' => $manual ? '' : (string) preg_replace('/[^A-Za-z0-9_-]/', '', Json::line($id, 64)),
            'name' => Json::line($raw['name'] ?? $raw['title'] ?? null, 200),
            'price' => $price,
            'old' => $old,
            'image' => Json::linkOk($raw['image'] ?? null) ? Json::trim(Json::str($raw['image'])) : '',
            'url' => Json::linkOk($raw['url'] ?? null) ? Json::trim(Json::str($raw['url'])) : '',
            'manual' => $manual,
        ];
    }

    /** productPrice: число → «12 900 ₽»; строка — как есть (только цифры, пробелы, знаки валют и разделители). */
    private static function price(mixed $v): string
    {
        if ($v === null || $v === '') {
            return '';
        }
        if ((is_int($v) || is_float($v)) && is_finite((float) $v)) {
            return self::format((float) $v) . self::NBSP . '₽';
        }
        $s = Json::line($v, 40);
        if (preg_match('/^[0-9][0-9' . Json::WS . ' .,]*$/uD', $s) === 1) {
            $n = preg_replace('/,/', '.', (string) preg_replace('/[' . Json::WS . ']/u', '', $s), 1);
            return preg_match('/^[0-9]+(\.[0-9]*)?$/D', (string) $n) === 1 ? self::format((float) $n) . self::NBSP . '₽' : '';
        }
        return preg_match('/^[0-9' . Json::WS . ' .,₽$€£¥₸₴руб.р-]+$/uiD', $s) === 1 && preg_match('/[0-9]/', $s) === 1 ? $s : '';
    }

    /** Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }): тысячи — неразрывным пробелом (1 234), дробь — запятой. */
    private static function format(float $n): string
    {
        $neg = $n < 0;
        $s = number_format(abs($n), 2, '.', '');
        [$int, $frac] = explode('.', $s);
        $frac = rtrim($frac, '0');
        if (strlen($int) > 3) {
            $int = (string) preg_replace('/\B(?=(\d{3})+(?!\d))/', self::NBSP, $int);
        }
        return ($neg ? '-' : '') . $int . ($frac !== '' ? ',' . $frac : '');
    }

    /** priceNum: число из цены для сравнения со старой. */
    private static function num(string $s): float
    {
        $t = preg_replace('/,/', '.', (string) preg_replace('/[^0-9.,]/', '', $s), 1);
        return preg_match('/^[0-9]*\.?[0-9]+$|^[0-9]+\.$/D', (string) $t) === 1 ? (float) $t : 0.0;
    }
}
