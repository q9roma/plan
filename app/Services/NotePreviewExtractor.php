<?php

namespace App\Services;

class NotePreviewExtractor
{
    private const DEFAULT_TITLE = 'Без названия';

    /**
     * Suggest a title from content if the current title is the default placeholder.
     */
    public static function suggestTitle(string $currentTitle, ?string $content): string
    {
        if ($currentTitle !== self::DEFAULT_TITLE) {
            return $currentTitle;
        }

        if (!$content) return $currentTitle;

        $blocks = json_decode($content, true);
        if (!is_array($blocks)) return $currentTitle;

        foreach ($blocks as $block) {
            if (!is_array($block) || !isset($block['type'])) continue;

            $suggested = self::titleFromBlock($block);
            if ($suggested) return mb_substr($suggested, 0, 255);
        }

        return $currentTitle;
    }

    private static function titleFromBlock(array $block): ?string
    {
        $type = $block['type'];
        $props = $block['props'] ?? [];

        if ($type === 'bookmark' && !empty($props['title'])) {
            return $props['title'];
        }

        if ($type === 'embed' && !empty($props['url'])) {
            $service = self::detectEmbedService($props['url']);
            $domain = self::extractDomain($props['url']);
            return $service . ' — ' . $domain;
        }

        if ($type === 'image') {
            $caption = $props['caption'] ?? '';
            return $caption ?: 'Изображение';
        }

        if (in_array($type, ['paragraph', 'heading'])) {
            $text = self::inlineToText($block['content'] ?? []);
            if ($text !== '') return $text;
        }

        return null;
    }

    private static function inlineToText(array $content): string
    {
        $parts = [];
        foreach ($content as $inline) {
            if (isset($inline['type']) && $inline['type'] === 'text' && isset($inline['text'])) {
                $parts[] = $inline['text'];
            }
            if (isset($inline['type']) && $inline['type'] === 'link' && isset($inline['content'])) {
                foreach ($inline['content'] as $c) {
                    if (isset($c['text'])) $parts[] = $c['text'];
                }
            }
        }
        return trim(implode('', $parts));
    }

    /**
     * Extract preview data from BlockNote JSON content.
     *
     * Returns: ['type' => string, 'data' => array, 'excerpt' => string]
     * Types: 'image', 'bookmark', 'embed', 'link', 'text'
     */
    public static function extract(?string $content): array
    {
        $default = ['type' => 'text', 'data' => [], 'excerpt' => ''];

        if (!$content) {
            return $default;
        }

        $blocks = json_decode($content, true);
        if (!is_array($blocks)) {
            return array_merge($default, ['excerpt' => mb_substr(strip_tags($content), 0, 160)]);
        }

        $preview = null;
        $textParts = [];

        foreach ($blocks as $block) {
            if (!is_array($block) || !isset($block['type'])) continue;

            if (!$preview) {
                $preview = self::extractBlockPreview($block);
            }

            self::collectText($block, $textParts);
        }

        $excerpt = mb_substr(implode(' ', $textParts), 0, 160);

        if ($preview) {
            return array_merge($preview, ['excerpt' => $excerpt]);
        }

        $linkPreview = self::findFirstLink($blocks);
        if ($linkPreview) {
            return array_merge($linkPreview, ['excerpt' => $excerpt]);
        }

        return ['type' => 'text', 'data' => [], 'excerpt' => $excerpt];
    }

    private static function extractBlockPreview(array $block): ?array
    {
        $type = $block['type'];
        $props = $block['props'] ?? [];

        if ($type === 'image' && !empty($props['url'])) {
            return [
                'type' => 'image',
                'data' => ['url' => $props['url'], 'caption' => $props['caption'] ?? ''],
            ];
        }

        if ($type === 'bookmark' && !empty($props['url'])) {
            return [
                'type' => 'bookmark',
                'data' => [
                    'url' => $props['url'],
                    'title' => $props['title'] ?? '',
                    'description' => $props['description'] ?? '',
                    'image' => $props['image'] ?? '',
                    'favicon' => $props['favicon'] ?? '',
                ],
            ];
        }

        if ($type === 'embed' && !empty($props['url'])) {
            $service = self::detectEmbedService($props['url']);
            return [
                'type' => 'embed',
                'data' => [
                    'url' => $props['url'],
                    'service' => $service,
                ],
            ];
        }

        return null;
    }

    private static function collectText(array $block, array &$parts): void
    {
        if (count($parts) > 10) return;

        $content = $block['content'] ?? null;
        if (is_array($content)) {
            foreach ($content as $inline) {
                if (isset($inline['type']) && $inline['type'] === 'text' && isset($inline['text'])) {
                    $text = trim($inline['text']);
                    if ($text !== '') {
                        $parts[] = $text;
                    }
                }
            }
        }

        if (isset($block['children']) && is_array($block['children'])) {
            foreach ($block['children'] as $child) {
                self::collectText($child, $parts);
            }
        }
    }

    private static function findFirstLink(array $blocks): ?array
    {
        foreach ($blocks as $block) {
            $content = $block['content'] ?? [];
            if (!is_array($content)) continue;

            foreach ($content as $inline) {
                if (!isset($inline['styles']) || !is_array($inline['styles'])) continue;

                if (isset($inline['type']) && $inline['type'] === 'link' && !empty($inline['href'])) {
                    $href = $inline['href'];
                    $text = '';
                    if (isset($inline['content']) && is_array($inline['content'])) {
                        foreach ($inline['content'] as $c) {
                            if (isset($c['text'])) $text .= $c['text'];
                        }
                    }
                    return [
                        'type' => 'link',
                        'data' => [
                            'url' => $href,
                            'text' => $text ?: $href,
                            'domain' => self::extractDomain($href),
                        ],
                    ];
                }
            }
        }

        return null;
    }

    private static function extractDomain(string $url): string
    {
        try {
            $parsed = parse_url($url);
            return $parsed['host'] ?? $url;
        } catch (\Throwable) {
            return $url;
        }
    }

    private static function detectEmbedService(string $url): string
    {
        $patterns = [
            'YouTube' => '/youtube\.com|youtu\.be/',
            'RuTube' => '/rutube\.ru/',
            'VK' => '/vk\.com\/(?:video|clip)/',
            'Vimeo' => '/vimeo\.com/',
            'Figma' => '/figma\.com/',
            'Holst' => '/holst\.so/',
            'Miro' => '/miro\.com/',
            'Loom' => '/loom\.com/',
            'Spotify' => '/spotify\.com/',
            'Yandex Music' => '/music\.yandex/',
            'Google Docs' => '/docs\.google\.com/',
            'Google Maps' => '/google\.\w+\/maps/',
            'Яндекс Карты' => '/yandex\.\w+\/maps/',
            'CodePen' => '/codepen\.io/',
            'CodeSandbox' => '/codesandbox\.io/',
            'Telegram' => '/t\.me\//',
        ];

        foreach ($patterns as $name => $pattern) {
            if (preg_match($pattern, $url)) {
                return $name;
            }
        }

        return 'Embed';
    }
}
