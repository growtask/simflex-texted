<?php

declare(strict_types=1);

namespace Simflex\Texted\Blocks;

use Simflex\Texted\Json;
use Simflex\Texted\JsonBlock;

/**
 * Карточка ссылки из JSON: { "type": "embed", "url", "title", "text", "image", "site", "date", "views", "likes", "compact" }
 * — как fromJson в embed.js (embedData → embedHTML). Страницу по ссылке сервер не читает: карточка — из описания.
 */
final class EmbedJson implements JsonBlock
{
    private const SOCIAL = '/(^|\.)(t\.me|telegram\.me|vk\.com|vk\.ru|ok\.ru|x\.com|twitter\.com|instagram\.com|facebook\.com|threads\.net|dzen\.ru|pikabu\.ru)$/iD';

    public function fromJson(array $raw, string $type, Json $json): string
    {
        $d = self::data($raw);
        if ($d['url'] === '') {
            return '';
        }
        $cls = 'ted-embed' . ($d['compact'] ? ' ted-embed--compact' : '');
        $attrs = $d['id'] !== '' ? ' data-ted-article="' . Json::escape($d['id']) . '"' : '';
        $letters = self::social($d['url']) ? ($d['title'] !== '' ? $d['title'] : $d['sub'])
            : (explode(' · ', $d['sub'])[0] !== '' ? explode(' · ', $d['sub'])[0] : $d['title']);
        $avatar = $d['avatar'] !== '' ? '<img class="ted-embed__avatar" src="' . Json::escape($d['avatar']) . '" alt="">'
            : '<span class="ted-embed__avatar">' . Json::escape(self::initials($letters)) . '</span>';
        $external = preg_match('/^https?:/i', $d['url']) === 1;
        $open = '<a class="ted-embed__open" href="' . Json::escape($d['url']) . '"' . ($external ? ' target="_blank" rel="noopener"' : '') . '>'
            . Json::escape($d['button']) . '</a>';
        $who = '<span class="ted-embed__who"><span class="ted-embed__name">' . Json::escape($d['title']) . '</span>'
            . ($d['sub'] !== '' ? '<span class="ted-embed__sub">' . Json::escape($d['sub']) . '</span>' : '') . '</span>';
        if ($d['compact']) {
            return '<div class="' . $cls . '"' . $attrs . '><div class="ted-embed__head">' . $avatar . $who . $open . '</div></div>';
        }
        $text = $d['text'] !== '' ? '<p class="ted-embed__text">' . Json::escape($d['text']) . '</p>' : '';
        $img = $d['image'] !== '' ? '<img class="ted-embed__img" src="' . Json::escape($d['image']) . '" alt="" loading="lazy">' : '';
        $pills = ($d['views'] !== '' ? '<span class="ted-embed__pill ted-embed__pill--views">' . Json::escape($d['views']) . '</span>' : '')
            . ($d['likes'] !== '' ? '<span class="ted-embed__pill ted-embed__pill--likes">' . Json::escape($d['likes']) . '</span>' : '');
        return '<div class="' . $cls . '"' . $attrs . '><div class="ted-embed__head">' . $avatar . $who . '</div>' . $text . $img
            . '<div class="ted-embed__foot">' . $pills . $open . '</div></div>';
    }

    /** embedData в embed.js: только строки в разумных пределах. @param array<string, mixed> $raw */
    private static function data(array $raw): array
    {
        $or = static fn (mixed ...$v): mixed => array_values(array_filter($v, [Json::class, 'truthy']))[0] ?? end($v);
        $url = Json::linkOk($raw['url'] ?? null) ? Json::trim(Json::str($raw['url'])) : '';
        $host = '';
        if ($url !== '' && preg_match('/^https?:/i', $url) === 1) {
            $host = (string) preg_replace('/^www\./', '', Json::hostname($url));
        }
        $site = Json::line($or($raw['site'] ?? null, $raw['author'] ?? null, $host), 80);
        $date = Json::line($raw['date'] ?? null, 40);
        $title = Json::line($raw['title'] ?? null, 200);
        $sub = Json::line($raw['sub'] ?? null, 120);
        return [
            'url' => $url,
            'id' => (string) preg_replace('/[^A-Za-z0-9_-]/', '', Json::line($raw['id'] ?? null, 64)),
            'title' => $title !== '' ? $title : ($site !== '' ? $site : $host),
            'text' => Json::line($or($raw['text'] ?? null, $raw['description'] ?? null), 500),
            'image' => Json::linkOk($raw['image'] ?? null, 'image') ? Json::trim(Json::str($raw['image'])) : '',
            'avatar' => Json::linkOk($raw['avatar'] ?? null, 'image') ? Json::trim(Json::str($raw['avatar'])) : '',
            'sub' => $sub !== '' ? $sub : implode(' · ', array_filter([$site, $date], static fn (string $s): bool => $s !== '')),
            'views' => self::count($raw['views'] ?? null),
            'likes' => self::count($raw['likes'] ?? null),
            'compact' => Json::truthy($raw['compact'] ?? null),
            'button' => ($b = Json::line($raw['button'] ?? null, 30)) !== '' ? $b : 'Открыть',
        ];
    }

    /** countOk: «1.2K», «12 300» — иначе пусто. */
    private static function count(mixed $v): string
    {
        $s = Json::line($v, 12);
        return preg_match('/^[0-9' . Json::WS . '.,]+[KkMmКкМм]?$/uD', $s) === 1 ? $s : '';
    }

    /** embedSocial: пост или страница соцсети (в заголовке карточки — имя автора). */
    private static function social(string $url): bool
    {
        $host = str_starts_with($url, '/') ? 'x.invalid' : Json::hostname($url);
        return preg_match(self::SOCIAL, $host) === 1;
    }

    /** embedInitials: две буквы для аватара. */
    private static function initials(string $name): string
    {
        $clean = (string) preg_replace('/[^\p{L}\p{N}' . Json::WS . ']/u', ' ', Json::line($name, 300));
        $words = array_values(array_filter(preg_split('/[' . Json::WS . ']+/u', $clean) ?: [], static fn (string $w): bool => $w !== ''));
        $s = count($words) > 1 ? (Json::chars($words[0])[0] ?? '') . (Json::chars($words[1])[0] ?? '') : Json::slice($words[0] ?? '', 2);
        return Json::upper($s);
    }
}
