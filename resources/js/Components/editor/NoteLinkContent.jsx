import { createReactInlineContentSpec } from '@blocknote/react';
import { router } from '@inertiajs/react';

export const NoteLinkContent = createReactInlineContentSpec(
    {
        type: 'noteLink',
        propSchema: {
            noteId: { default: '' },
            noteTitle: { default: '' },
            noteRoute: { default: '' },
        },
        content: 'none',
    },
    {
        render: (props) => {
            const { noteId, noteTitle, noteRoute } = props.inlineContent.props;

            function handleClick(e) {
                e.preventDefault();
                e.stopPropagation();
                if (noteRoute && noteId) {
                    router.visit(noteRoute);
                }
            }

            return (
                <span
                    onClick={handleClick}
                    className="inline-flex cursor-pointer items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-sm font-medium text-primary underline decoration-primary/30 transition-colors hover:bg-primary/20 hover:decoration-primary/50"
                    title={noteTitle}
                    contentEditable={false}
                >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 opacity-60">
                        <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    </svg>
                    {noteTitle || 'Заметка'}
                </span>
            );
        },
    },
);
