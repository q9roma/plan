import { createReactBlockSpec } from '@blocknote/react';
import { useState } from 'react';
import { Play, ExternalLink, Link2 } from 'lucide-react';

const EMBED_PATTERNS = [
    {
        name: 'YouTube',
        test: /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/,
        toEmbed: (match) => `https://www.youtube.com/embed/${match[1]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'RuTube',
        test: /rutube\.ru\/video\/([\w]+)/,
        toEmbed: (match) => `https://rutube.ru/play/embed/${match[1]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'VK Видео',
        test: /vk\.com\/video(-?\d+)_(\d+)/,
        toEmbed: (match) => `https://vk.com/video_ext.php?oid=${match[1]}&id=${match[2]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'VK Клип',
        test: /vk\.com\/clip(-?\d+)_(\d+)/,
        toEmbed: (match) => `https://vk.com/video_ext.php?oid=${match[1]}&id=${match[2]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Vimeo',
        test: /vimeo\.com\/(\d+)/,
        toEmbed: (match) => `https://player.vimeo.com/video/${match[1]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Figma',
        test: /figma\.com\/(file|proto|design|board)\//,
        toEmbed: (_, url) => `https://www.figma.com/embed?embed_host=plan&url=${encodeURIComponent(url)}`,
        aspect: '62.5%',
        minHeight: 450,
    },
    {
        name: 'Holst',
        test: /holst\.so\/board\/([\w-]+)/,
        toEmbed: (match) => `https://holst.so/board/${match[1]}?embed=true`,
        aspect: '56.25%',
        minHeight: 400,
    },
    {
        name: 'Miro',
        test: /miro\.com\/app\/board\/([\w=]+)/,
        toEmbed: (match) => `https://miro.com/app/live-embed/${match[1]}/`,
        aspect: '56.25%',
        minHeight: 400,
    },
    {
        name: 'Loom',
        test: /loom\.com\/share\/([\w]+)/,
        toEmbed: (match) => `https://www.loom.com/embed/${match[1]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Яндекс Карты',
        test: /yandex\.\w+\/maps\/.*[?&]ll=([\d.]+)%([\d.]+)/,
        toEmbed: (_, url) => url.replace('/maps/', '/map-widget/v1/'),
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Google Docs',
        test: /docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([\w-]+)/,
        toEmbed: (match) => `https://docs.google.com/${match[1]}/d/${match[2]}/preview`,
        aspect: '75%',
        minHeight: 500,
    },
    {
        name: 'Google Maps',
        test: /google\.\w+\/maps/,
        toEmbed: (_, url) => `https://maps.google.com/maps?output=embed&q=${encodeURIComponent(url)}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Spotify',
        test: /open\.spotify\.com\/(track|album|playlist|episode)\/([\w]+)/,
        toEmbed: (match) => `https://open.spotify.com/embed/${match[1]}/${match[2]}`,
        aspect: null,
        fixedHeight: 152,
    },
    {
        name: 'Yandex Music',
        test: /music\.yandex\.\w+\/(album\/\d+(?:\/track\/\d+)?)/,
        toEmbed: (match) => `https://music.yandex.ru/iframe/#${match[1]}`,
        aspect: null,
        fixedHeight: 180,
    },
    {
        name: 'CodePen',
        test: /codepen\.io\/([\w-]+)\/pen\/([\w]+)/,
        toEmbed: (match) => `https://codepen.io/${match[1]}/embed/${match[2]}?default-tab=result`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'CodeSandbox',
        test: /codesandbox\.io\/s\/([\w-]+)/,
        toEmbed: (match) => `https://codesandbox.io/embed/${match[1]}`,
        aspect: '56.25%',
        minHeight: 360,
    },
    {
        name: 'Telegram',
        test: /t\.me\/([\w]+)\/(\d+)/,
        toEmbed: (match) => `https://t.me/${match[1]}/${match[2]}?embed=1`,
        aspect: null,
        fixedHeight: 300,
    },
];

export function detectEmbed(url) {
    for (const pattern of EMBED_PATTERNS) {
        const match = url.match(pattern.test);
        if (match) {
            return {
                name: pattern.name,
                embedUrl: pattern.toEmbed(match, url),
                aspect: pattern.aspect,
                minHeight: pattern.minHeight,
                fixedHeight: pattern.fixedHeight,
            };
        }
    }
    return null;
}

function EmbedInput({ onSubmit }) {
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
            <Play className="h-5 w-5 shrink-0 text-neutral-400" />
            <input
                type="url"
                value={inputUrl}
                onChange={e => setInputUrl(e.target.value)}
                placeholder="YouTube, Figma, Miro, VK, Loom, Spotify..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                autoFocus
            />
            <button
                type="submit"
                disabled={!inputUrl.trim()}
                className="shrink-0 rounded-lg bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
            >
                Встроить
            </button>
        </form>
    );
}

function EmbedPlayer({ url, embed }) {
    const containerStyle = embed.fixedHeight
        ? { height: embed.fixedHeight }
        : { paddingBottom: embed.aspect, minHeight: embed.minHeight };

    return (
        <div
            contentEditable={false}
            className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
        >
            <div
                className={embed.fixedHeight ? '' : 'relative w-full'}
                style={containerStyle}
            >
                <iframe
                    src={embed.embedUrl}
                    className={embed.fixedHeight
                        ? 'h-full w-full'
                        : 'absolute inset-0 h-full w-full'
                    }
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
                    style={{ border: 'none' }}
                />
            </div>
            <div className="flex items-center gap-2 border-t border-neutral-200 bg-white px-3.5 py-2">
                <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 shrink-0 rounded-full bg-green-400" />
                    <span className="text-xs font-medium text-neutral-600">{embed.name}</span>
                </div>
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto flex items-center gap-1 text-xs text-neutral-400 transition-colors hover:text-neutral-600"
                >
                    Открыть оригинал
                    <ExternalLink className="h-3 w-3" />
                </a>
            </div>
        </div>
    );
}

function EmbedFallback({ url }) {
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3.5 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-white"
            contentEditable={false}
        >
            <Link2 className="h-4 w-4 shrink-0 text-neutral-400" />
            <span className="min-w-0 flex-1 truncate">{url}</span>
            <span className="shrink-0 rounded-md bg-neutral-200/70 px-2 py-0.5 text-[11px] text-neutral-500">
                Формат не поддерживается
            </span>
        </a>
    );
}

function EmbedRender({ block, editor }) {
    const { url } = block.props;

    if (!url) {
        return (
            <EmbedInput
                onSubmit={(rawUrl) => {
                    editor.updateBlock(block, { props: { url: rawUrl } });
                }}
            />
        );
    }

    const embed = detectEmbed(url);

    if (!embed) {
        return <EmbedFallback url={url} />;
    }

    return <EmbedPlayer url={url} embed={embed} />;
}

export const Embed = createReactBlockSpec(
    {
        type: 'embed',
        propSchema: {
            url: { default: '' },
        },
        content: 'none',
    },
    {
        render: EmbedRender,
    },
);
