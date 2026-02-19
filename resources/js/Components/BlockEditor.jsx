import {
    useCreateBlockNote,
    getDefaultReactSlashMenuItems,
    SuggestionMenuController,
    ReactFileBlock,
    ReactImageBlock,
    ReactVideoBlock,
    ReactAudioBlock,
} from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import { BlockNoteSchema, defaultBlockSpecs, defaultInlineContentSpecs } from '@blocknote/core';
import { ru } from '@blocknote/core/locales';
import '@blocknote/mantine/style.css';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Bookmark } from './editor/BookmarkBlock';
import { Embed, detectEmbed } from './editor/EmbedBlock';
import { NoteLinkContent } from './editor/NoteLinkContent';

const schema = BlockNoteSchema.create({
    blockSpecs: {
        ...defaultBlockSpecs,
        file: ReactFileBlock(),
        image: ReactImageBlock(),
        video: ReactVideoBlock(),
        audio: ReactAudioBlock(),
        bookmark: Bookmark(),
        embed: Embed(),
    },
    inlineContentSpecs: {
        ...defaultInlineContentSpecs,
        noteLink: NoteLinkContent,
    },
});

function parseContent(content) {
    if (!content) return [{ type: 'paragraph', content: [] }];
    try {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
        if (typeof content === 'string' && content.trim()) {
            return [{ type: 'paragraph', content: [{ type: 'text', text: content }] }];
        }
    }
    return [{ type: 'paragraph', content: [] }];
}

function createUploadHandler(noteId) {
    if (!noteId) return undefined;

    return async (file) => {
        const isImage = file.type.startsWith('image/');
        const url = isImage
            ? route('notes.upload.image', noteId)
            : route('notes.upload.attachment', noteId);

        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
            },
            body: formData,
        });

        if (!res.ok) throw new Error('Upload failed');

        const data = await res.json();
        return data.url;
    };
}

function isUrl(text) {
    try {
        const url = new URL(text);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

function getCustomSlashMenuItems(editor) {
    const defaults = getDefaultReactSlashMenuItems(editor);

    const bookmarkItem = {
        title: 'Закладка',
        subtext: 'Сохранить ссылку с превью',
        group: 'Медиа',
        onItemClick: () => {
            editor.insertBlocks(
                [{ type: 'bookmark' }],
                editor.getTextCursorPosition().block,
                'after',
            );
        },
        aliases: ['bookmark', 'link', 'url', 'закладка', 'ссылка'],
        badge: undefined,
    };

    const embedItem = {
        title: 'Встроить',
        subtext: 'YouTube, Figma, Miro, VK, Holst...',
        group: 'Медиа',
        onItemClick: () => {
            editor.insertBlocks(
                [{ type: 'embed' }],
                editor.getTextCursorPosition().block,
                'after',
            );
        },
        aliases: ['embed', 'youtube', 'video', 'figma', 'miro', 'vk', 'holst', 'rutube', 'loom', 'spotify', 'telegram', 'встроить', 'видео'],
        badge: undefined,
    };

    return [...defaults, bookmarkItem, embedItem];
}

/**
 * @param {object} props
 * @param {string} props.content - Note content JSON
 * @param {function} props.onContentChange - Called with content JSON string on every change
 * @param {boolean} props.editable
 * @param {number} props.noteId
 * @param {string} props.noteScope - 'personal' or 'team'
 * @param {string} props.noteRoute - route name for note links
 */
export default function BlockEditor({ content, onContentChange, editable = true, noteId, noteScope = 'personal', noteRoute: noteRouteName }) {
    const initialContent = useMemo(() => parseContent(content), []);
    const onChangeRef = useRef(onContentChange);
    onChangeRef.current = onContentChange;

    const uploadFile = useMemo(() => createUploadHandler(noteId), [noteId]);

    const editor = useCreateBlockNote({
        schema,
        initialContent,
        uploadFile,
        dictionary: ru,
    });

    useEffect(() => {
        if (!editable) return;
        editor.onChange(() => {
            if (onChangeRef.current) {
                onChangeRef.current(JSON.stringify(editor.document));
            }
        });
    }, [editor, editable]);

    const handlePaste = useCallback((event) => {
        if (!editable) return false;

        const text = event.clipboardData?.getData('text/plain')?.trim();
        if (!text || !isUrl(text)) return false;

        const currentBlock = editor.getTextCursorPosition().block;
        const blockContent = currentBlock?.content;
        const isEmpty = !blockContent || (Array.isArray(blockContent) && blockContent.length === 0)
            || (Array.isArray(blockContent) && blockContent.length === 1 && blockContent[0].type === 'text' && !blockContent[0].text);

        if (!isEmpty) return false;

        event.preventDefault();

        const embed = detectEmbed(text);
        if (embed) {
            editor.updateBlock(currentBlock, {
                type: 'embed',
                props: { url: text },
            });
        } else {
            editor.updateBlock(currentBlock, {
                type: 'bookmark',
                props: { url: '' },
            });
            fetch(route('bookmark.meta'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ url: text }),
            })
                .then(r => r.json())
                .then(meta => {
                    editor.updateBlock(currentBlock, {
                        props: {
                            url: meta.url || text,
                            title: meta.title || '',
                            description: meta.description || '',
                            image: meta.image || '',
                            favicon: meta.favicon || '',
                        },
                    });
                })
                .catch(() => {
                    editor.updateBlock(currentBlock, {
                        props: { url: text, title: text },
                    });
                });
        }

        return true;
    }, [editor, editable]);

    const getMentionItems = useCallback(async (query) => {
        try {
            const res = await fetch(`/notes/search?q=${encodeURIComponent(query)}&scope=${noteScope}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
            });
            const notes = await res.json();
            return notes
                .filter(n => n.id !== noteId)
                .map(n => ({
                    title: n.title,
                    onItemClick: () => {
                        const routeName = noteRouteName || (noteScope === 'team' ? 'stashes.show' : 'personal.notes.show');
                        let noteUrl;
                        try { noteUrl = route(routeName, n.id); } catch { noteUrl = '#'; }
                        editor.insertInlineContent([
                            {
                                type: 'noteLink',
                                props: { noteId: String(n.id), noteTitle: n.title, noteRoute: noteUrl },
                            },
                            ' ',
                        ]);
                    },
                }));
        } catch {
            return [];
        }
    }, [editor, noteId, noteScope, noteRouteName]);

    return (
        <div onPasteCapture={handlePaste}>
            <BlockNoteView
                editor={editor}
                editable={editable}
                theme="light"
                slashMenu={false}
            >
                <SuggestionMenuController
                    triggerCharacter="/"
                    getItems={async (query) =>
                        getCustomSlashMenuItems(editor).filter(
                            (item) =>
                                item.title.toLowerCase().includes(query.toLowerCase()) ||
                                (item.aliases || []).some(a => a.toLowerCase().includes(query.toLowerCase())),
                        )
                    }
                />
                <SuggestionMenuController
                    triggerCharacter="@"
                    getItems={getMentionItems}
                />
            </BlockNoteView>
        </div>
    );
}
