<?php

namespace App\Services;

use App\Models\Note;
use App\Models\NoteLink;

class NoteLinkSyncer
{
    /**
     * Parse BlockNote JSON content and sync note_links for the given note.
     */
    public static function sync(Note $note): void
    {
        $targetIds = self::extractNoteIds($note->content);

        // Remove self-references
        $targetIds = array_filter($targetIds, fn ($id) => $id !== $note->id);

        $existing = NoteLink::where('source_note_id', $note->id)->pluck('target_note_id')->toArray();

        $toAdd = array_diff($targetIds, $existing);
        $toRemove = array_diff($existing, $targetIds);

        if ($toRemove) {
            NoteLink::where('source_note_id', $note->id)
                ->whereIn('target_note_id', $toRemove)
                ->delete();
        }

        foreach ($toAdd as $targetId) {
            if (Note::where('id', $targetId)->exists()) {
                NoteLink::firstOrCreate([
                    'source_note_id' => $note->id,
                    'target_note_id' => $targetId,
                ]);
            }
        }
    }

    /**
     * Recursively extract note IDs from BlockNote JSON content.
     */
    private static function extractNoteIds(?string $content): array
    {
        if (!$content) return [];

        $blocks = json_decode($content, true);
        if (!is_array($blocks)) return [];

        $ids = [];
        self::walkBlocks($blocks, $ids);

        return array_unique($ids);
    }

    private static function walkBlocks(array $blocks, array &$ids): void
    {
        foreach ($blocks as $block) {
            if (!is_array($block)) continue;

            // Check inline content for noteLink type
            if (isset($block['content']) && is_array($block['content'])) {
                self::walkInlineContent($block['content'], $ids);
            }

            // Recurse into children
            if (isset($block['children']) && is_array($block['children'])) {
                self::walkBlocks($block['children'], $ids);
            }
        }
    }

    private static function walkInlineContent(array $inlineContent, array &$ids): void
    {
        foreach ($inlineContent as $item) {
            if (!is_array($item)) continue;

            if (($item['type'] ?? '') === 'noteLink' && isset($item['props']['noteId'])) {
                $ids[] = (int) $item['props']['noteId'];
            }
        }
    }
}
