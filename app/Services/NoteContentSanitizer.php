<?php

namespace App\Services;

class NoteContentSanitizer
{
    private const MAX_CONTENT_LENGTH = 2_000_000; // ~2MB of JSON
    private const MAX_BLOCKS = 5000;

    private const ALLOWED_PROTOCOLS = ['http', 'https', 'mailto'];

    public static function sanitize(?string $content): ?string
    {
        if ($content === null || $content === '') {
            return $content;
        }

        if (strlen($content) > self::MAX_CONTENT_LENGTH) {
            return null;
        }

        $data = json_decode($content, true);
        if (!is_array($data)) {
            return e(mb_substr($content, 0, 10000));
        }

        $blockCount = 0;
        $sanitized = self::sanitizeBlocks($data, $blockCount);

        return json_encode($sanitized, JSON_UNESCAPED_UNICODE);
    }

    private static function sanitizeBlocks(array $blocks, int &$count): array
    {
        $result = [];
        foreach ($blocks as $block) {
            if ($count >= self::MAX_BLOCKS) break;
            $count++;

            if (isset($block['content']) && is_array($block['content'])) {
                $block['content'] = self::sanitizeInlineContent($block['content']);
            }
            if (isset($block['children']) && is_array($block['children'])) {
                $block['children'] = self::sanitizeBlocks($block['children'], $count);
            }
            if (isset($block['props']) && is_array($block['props'])) {
                $block['props'] = self::sanitizeProps($block['props']);
            }

            $result[] = $block;
        }
        return $result;
    }

    private static function sanitizeInlineContent(array $content): array
    {
        foreach ($content as &$item) {
            if (isset($item['type']) && $item['type'] === 'link' && isset($item['href'])) {
                $item['href'] = self::sanitizeUrl($item['href']);
            }
            if (isset($item['styles']['textColor'])) {
                $item['styles']['textColor'] = self::sanitizeCssValue($item['styles']['textColor']);
            }
            if (isset($item['styles']['backgroundColor'])) {
                $item['styles']['backgroundColor'] = self::sanitizeCssValue($item['styles']['backgroundColor']);
            }
            if (isset($item['content']) && is_array($item['content'])) {
                $item['content'] = self::sanitizeInlineContent($item['content']);
            }
        }
        return $content;
    }

    private static function sanitizeProps(array $props): array
    {
        if (isset($props['url'])) {
            $props['url'] = self::sanitizeUrl($props['url']);
        }
        return $props;
    }

    private static function sanitizeUrl(string $url): string
    {
        $url = trim($url);
        $parsed = parse_url($url);
        if (!$parsed) return '';

        if (isset($parsed['scheme'])) {
            if (!in_array(strtolower($parsed['scheme']), self::ALLOWED_PROTOCOLS)) {
                return '';
            }
        }

        return $url;
    }

    private static function sanitizeCssValue(string $value): string
    {
        return preg_replace('/[^a-zA-Z0-9#\-_,.\s()%]/', '', $value);
    }
}
