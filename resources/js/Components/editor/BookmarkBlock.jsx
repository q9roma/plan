import { createReactBlockSpec } from '@blocknote/react';
import { useState } from 'react';
import { Globe, ExternalLink, Loader2, Link2 } from 'lucide-react';

function BookmarkInput({ onSubmit, loading }) {
    const [inputUrl, setInputUrl] = useState('');

    function handleSubmit(e) {
        e.preventDefault();
        if (inputUrl.trim()) onSubmit(inputUrl.trim());
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/80 px-4 py-3.5"
        >
            <Link2 className="h-5 w-5 shrink-0 text-neutral-400" />
            <input
                type="url"
                value={inputUrl}
                onChange={e => setInputUrl(e.target.value)}
                placeholder="Вставьте URL для закладки..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                autoFocus
            />
            <button
                type="submit"
                disabled={loading || !inputUrl.trim()}
                className="shrink-0 rounded-lg bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
            >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Добавить'}
            </button>
        </form>
    );
}

function BookmarkCard({ url, title, description, image, favicon }) {
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all hover:border-neutral-300 hover:shadow-sm"
            contentEditable={false}
        >
            <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                <div>
                    <div className="mb-1 flex items-center gap-2">
                        <span className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 group-hover:text-blue-600">
                            {title || url}
                        </span>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    {description && (
                        <p className="line-clamp-2 text-[13px] leading-relaxed text-neutral-500">
                            {description}
                        </p>
                    )}
                </div>
                <div className="mt-3 flex items-center gap-2">
                    {favicon ? (
                        <img
                            src={favicon}
                            alt=""
                            className="h-4 w-4 shrink-0 rounded-sm"
                            onError={e => { e.target.style.display = 'none'; }}
                        />
                    ) : (
                        <Globe className="h-4 w-4 shrink-0 text-neutral-400" />
                    )}
                    <span className="truncate text-xs text-neutral-400">
                        {(() => { try { return new URL(url).hostname; } catch { return url; } })()}
                    </span>
                </div>
            </div>
            {image && (
                <div className="hidden w-[220px] shrink-0 border-l border-neutral-100 sm:block">
                    <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={e => { e.target.parentElement.style.display = 'none'; }}
                    />
                </div>
            )}
        </a>
    );
}

function BookmarkRender({ block, editor }) {
    const { url, title, description, image, favicon } = block.props;
    const [loading, setLoading] = useState(false);

    async function handleSubmit(rawUrl) {
        setLoading(true);
        try {
            const res = await fetch(route('bookmark.meta'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ url: rawUrl }),
            });
            const meta = await res.json();
            editor.updateBlock(block, {
                props: {
                    url: meta.url || rawUrl,
                    title: meta.title || '',
                    description: meta.description || '',
                    image: meta.image || '',
                    favicon: meta.favicon || '',
                },
            });
        } catch {
            editor.updateBlock(block, {
                props: { url: rawUrl, title: rawUrl },
            });
        } finally {
            setLoading(false);
        }
    }

    if (!url) {
        return <BookmarkInput onSubmit={handleSubmit} loading={loading} />;
    }

    return (
        <BookmarkCard
            url={url}
            title={title}
            description={description}
            image={image}
            favicon={favicon}
        />
    );
}

export const Bookmark = createReactBlockSpec(
    {
        type: 'bookmark',
        propSchema: {
            url: { default: '' },
            title: { default: '' },
            description: { default: '' },
            image: { default: '' },
            favicon: { default: '' },
        },
        content: 'none',
    },
    {
        render: BookmarkRender,
    },
);
