<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class BookmarkController extends Controller
{
    public function fetchMeta(Request $request): JsonResponse
    {
        $request->validate([
            'url' => ['required', 'url', 'max:2048'],
        ]);

        $url = $request->input('url');

        $parsed = parse_url($url);
        if (!$parsed || !in_array($parsed['scheme'] ?? '', ['http', 'https'])) {
            return response()->json(['error' => 'Invalid URL'], 422);
        }

        try {
            $response = Http::timeout(5)
                ->withHeaders(['User-Agent' => 'Mozilla/5.0 (compatible; PlanBot/1.0)'])
                ->get($url);

            if (!$response->successful()) {
                return response()->json($this->fallbackMeta($url));
            }

            $html = $response->body();
            $meta = $this->extractMeta($html, $url);

            return response()->json($meta);
        } catch (\Exception $e) {
            return response()->json($this->fallbackMeta($url));
        }
    }

    private function extractMeta(string $html, string $url): array
    {
        $doc = new \DOMDocument();
        @$doc->loadHTML('<?xml encoding="utf-8"?>' . mb_substr($html, 0, 200000), LIBXML_NOERROR);

        $title = $this->getMetaTag($doc, 'og:title')
            ?? $this->getTitleTag($doc)
            ?? parse_url($url, PHP_URL_HOST);

        $description = $this->getMetaTag($doc, 'og:description')
            ?? $this->getMetaTag($doc, 'description')
            ?? '';

        $image = $this->getMetaTag($doc, 'og:image') ?? '';
        if ($image && !str_starts_with($image, 'http')) {
            $base = parse_url($url, PHP_URL_SCHEME) . '://' . parse_url($url, PHP_URL_HOST);
            $image = $base . '/' . ltrim($image, '/');
        }

        $favicon = $this->getFavicon($doc, $url);

        return [
            'url' => $url,
            'title' => mb_substr($title, 0, 500),
            'description' => mb_substr($description, 0, 1000),
            'image' => $image,
            'favicon' => $favicon,
        ];
    }

    private function getMetaTag(\DOMDocument $doc, string $name): ?string
    {
        $xpath = new \DOMXPath($doc);

        $node = $xpath->query("//meta[@property='{$name}']/@content")->item(0);
        if ($node) return trim($node->nodeValue);

        $node = $xpath->query("//meta[@name='{$name}']/@content")->item(0);
        if ($node) return trim($node->nodeValue);

        return null;
    }

    private function getTitleTag(\DOMDocument $doc): ?string
    {
        $titles = $doc->getElementsByTagName('title');
        return $titles->length > 0 ? trim($titles->item(0)->textContent) : null;
    }

    private function getFavicon(\DOMDocument $doc, string $url): string
    {
        $xpath = new \DOMXPath($doc);
        $node = $xpath->query("//link[contains(@rel, 'icon')]/@href")->item(0);

        if ($node) {
            $href = trim($node->nodeValue);
            if (str_starts_with($href, 'http')) return $href;
            $base = parse_url($url, PHP_URL_SCHEME) . '://' . parse_url($url, PHP_URL_HOST);
            return $base . '/' . ltrim($href, '/');
        }

        return parse_url($url, PHP_URL_SCHEME) . '://' . parse_url($url, PHP_URL_HOST) . '/favicon.ico';
    }

    private function fallbackMeta(string $url): array
    {
        return [
            'url' => $url,
            'title' => parse_url($url, PHP_URL_HOST) ?? $url,
            'description' => '',
            'image' => '',
            'favicon' => parse_url($url, PHP_URL_SCHEME) . '://' . parse_url($url, PHP_URL_HOST) . '/favicon.ico',
        ];
    }
}
