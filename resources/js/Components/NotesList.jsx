import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Badge } from '@/Components/ui/badge';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/Components/ui/dialog';
import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import {
    ChevronRight, ExternalLink, FileText, Folder, FolderInput, FolderPlus,
    Globe, Image, Link2, MoreHorizontal, Pencil, Play, Plus, Share2, Tag, Trash2,
} from 'lucide-react';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';

const EMBED_ICONS = {
    YouTube: '▶️', RuTube: '▶️', VK: '🎬', Vimeo: '▶️',
    Figma: '🎨', Holst: '🖌️', Miro: '📋', Loom: '🎥',
    Spotify: '🎵', 'Yandex Music': '🎵', 'Google Docs': '📄',
    'Google Maps': '🗺️', 'Яндекс Карты': '🗺️',
    CodePen: '💻', CodeSandbox: '💻', Telegram: '✈️',
};

function FolderTree({ folders, currentFolderId, onNavigate, level = 0 }) {
    return (
        <div className={level > 0 ? 'ml-3 border-l pl-2' : ''}>
            {folders.map(f => (
                <div key={f.id}>
                    <button
                        onClick={() => onNavigate(f.id)}
                        className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-muted/50 ${
                            f.id === currentFolderId ? 'bg-primary/10 font-medium text-primary' : 'text-foreground'
                        }`}
                    >
                        <Folder className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{f.name}</span>
                    </button>
                    {f.children?.length > 0 && (
                        <FolderTree folders={f.children} currentFolderId={currentFolderId} onNavigate={onNavigate} level={level + 1} />
                    )}
                </div>
            ))}
        </div>
    );
}

function NewFolderDialog({ open, onOpenChange, parentId, storeRoute }) {
    const { data, setData, post, processing, reset } = useForm({ name: '', parent_id: parentId });

    function submit(e) {
        e.preventDefault();
        post(storeRoute, { onSuccess: () => { reset(); onOpenChange(false); } });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader><DialogTitle>Новая папка</DialogTitle></DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Название" required autoFocus />
                    <DialogFooter>
                        <Button type="submit" disabled={processing} size="sm">Создать</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function RenameFolderDialog({ open, onOpenChange, folder }) {
    const { data, setData, patch, processing, reset } = useForm({ name: folder.name });

    function submit(e) {
        e.preventDefault();
        patch(route('folders.update', folder.id), { onSuccess: () => { reset(); onOpenChange(false); } });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader><DialogTitle>Переименовать папку</DialogTitle></DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <Input value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Название" required autoFocus />
                    <DialogFooter>
                        <Button type="submit" disabled={processing} size="sm">Сохранить</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ImageCard({ note, noteRoute, showShares, onMove }) {
    return (
        <Link href={route(noteRoute, note.id)} className="group relative overflow-hidden rounded-xl border transition-all hover:border-neutral-300 hover:shadow-sm">
            <MoveButton note={note} onMove={onMove} />
            <div className="relative h-36 overflow-hidden bg-neutral-100">
                <img
                    src={note.preview_data.url}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    onError={e => { e.target.parentElement.classList.add('hidden'); }}
                />
            </div>
            <CardBody note={note} showShares={showShares} />
        </Link>
    );
}

function BookmarkCard({ note, noteRoute, showShares, onMove }) {
    const d = note.preview_data;
    return (
        <Link href={route(noteRoute, note.id)} className="group relative overflow-hidden rounded-xl border transition-all hover:border-neutral-300 hover:shadow-sm">
            <MoveButton note={note} onMove={onMove} />
            {d.image && (
                <div className="relative h-28 overflow-hidden bg-neutral-100">
                    <img
                        src={d.image}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        onError={e => { e.target.parentElement.classList.add('hidden'); }}
                    />
                </div>
            )}
            <div className="p-3">
                <div className="mb-1 flex items-center gap-1.5">
                    {d.favicon ? (
                        <img src={d.favicon} alt="" className="h-3.5 w-3.5 shrink-0 rounded-sm" onError={e => { e.target.style.display = 'none'; }} />
                    ) : (
                        <Globe className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <span className="truncate text-xs text-muted-foreground">
                        {(() => { try { return new URL(d.url).hostname; } catch { return d.url; } })()}
                    </span>
                </div>
                <h3 className="text-sm font-medium leading-tight line-clamp-1">{note.title}</h3>
                {d.title && d.title !== note.title && (
                    <p className="mt-0.5 text-xs text-blue-600/80 line-clamp-1">{d.title}</p>
                )}
                {d.description && (
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{d.description}</p>
                )}
                <CardMeta note={note} showShares={showShares} />
            </div>
        </Link>
    );
}

function EmbedCard({ note, noteRoute, showShares, onMove }) {
    const d = note.preview_data;
    const icon = EMBED_ICONS[d.service] || '🔗';
    return (
        <Link href={route(noteRoute, note.id)} className="group relative overflow-hidden rounded-xl border transition-all hover:border-neutral-300 hover:shadow-sm">
            <MoveButton note={note} onMove={onMove} />
            <div className="flex items-center gap-3 border-b bg-neutral-50 px-3 py-2.5">
                <span className="text-lg">{icon}</span>
                <div className="min-w-0 flex-1">
                    <span className="text-xs font-medium text-neutral-600">{d.service}</span>
                    <p className="truncate text-[11px] text-neutral-400">
                        {(() => { try { return new URL(d.url).hostname; } catch { return ''; } })()}
                    </p>
                </div>
                <Play className="h-4 w-4 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-600" />
            </div>
            <CardBody note={note} showShares={showShares} />
        </Link>
    );
}

function LinkCard({ note, noteRoute, showShares, onMove }) {
    const d = note.preview_data;
    return (
        <Link href={route(noteRoute, note.id)} className="group relative overflow-hidden rounded-xl border transition-all hover:border-neutral-300 hover:shadow-sm">
            <MoveButton note={note} onMove={onMove} />
            <div className="flex items-center gap-2 border-b bg-blue-50/50 px-3 py-2">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                <span className="truncate text-xs text-blue-600">{d.domain || d.url}</span>
            </div>
            <CardBody note={note} showShares={showShares} />
        </Link>
    );
}

function TextCard({ note, noteRoute, showShares, onMove }) {
    return (
        <Link href={route(noteRoute, note.id)} className="group relative overflow-hidden rounded-xl border p-3 transition-all hover:border-neutral-300 hover:shadow-sm">
            <MoveButton note={note} onMove={onMove} />
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium leading-tight line-clamp-1">{note.title}</h3>
                <CardBadges note={note} showShares={showShares} />
            </div>
            {note.excerpt && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{note.excerpt}</p>
            )}
            <CardMeta note={note} showShares={showShares} />
        </Link>
    );
}

function CardBody({ note, showShares }) {
    return (
        <div className="p-3">
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium leading-tight line-clamp-1">{note.title}</h3>
                <CardBadges note={note} showShares={showShares} />
            </div>
            {note.excerpt && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{note.excerpt}</p>
            )}
            <CardMeta note={note} showShares={showShares} />
        </div>
    );
}

function CardBadges({ note, showShares }) {
    return (
        <div className="flex shrink-0 gap-1">
            {note.is_shared && (
                <Badge variant="outline" className="px-1 py-0 text-[10px]">
                    <Share2 className="mr-0.5 h-2.5 w-2.5" />Шара
                </Badge>
            )}
            {showShares && note.shares_count > 0 && (
                <Badge variant="secondary" className="px-1 py-0 text-[10px]">{note.shares_count}</Badge>
            )}
        </div>
    );
}

function NoteTags({ tags }) {
    if (!tags?.length) return null;
    return (
        <div className="mt-1.5 flex flex-wrap gap-1">
            {tags.map(tag => (
                <span
                    key={tag.id}
                    className="inline-block rounded-full px-1.5 py-0 text-[10px] leading-4 font-medium"
                    style={{ backgroundColor: tag.color + '20', color: tag.color }}
                >
                    {tag.name}
                </span>
            ))}
        </div>
    );
}

function CardMeta({ note, showShares }) {
    return (
        <>
            <NoteTags tags={note.tags} />
            <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
                {note.author && (
                    <Avatar className="h-5 w-5">
                        {note.author_avatar && <AvatarImage src={note.author_avatar} alt={note.author} />}
                        <AvatarFallback className="text-[8px]">{note.author?.[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                )}
                {note.author && <span>{note.author}</span>}
                {note.author && <span className="text-muted-foreground/50">&middot;</span>}
                <span>{note.updated_at}</span>
            </div>
        </>
    );
}

function MoveButton({ note, onMove }) {
    if (!onMove) return null;
    return (
        <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMove(note); }}
            className="absolute right-1.5 top-1.5 z-10 rounded-md bg-background/80 p-1 opacity-0 shadow-sm ring-1 ring-border/50 backdrop-blur transition-opacity hover:bg-background group-hover:opacity-100"
            title="Переместить"
        >
            <FolderInput className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
    );
}

function NoteCard({ note, noteRoute, showShares, onMove }) {
    const type = note.preview_type;
    const data = note.preview_data;

    if (type === 'image' && data?.url) {
        return <ImageCard note={note} noteRoute={noteRoute} showShares={showShares} onMove={onMove} />;
    }
    if (type === 'bookmark' && data?.url) {
        return <BookmarkCard note={note} noteRoute={noteRoute} showShares={showShares} onMove={onMove} />;
    }
    if (type === 'embed' && data?.service) {
        return <EmbedCard note={note} noteRoute={noteRoute} showShares={showShares} onMove={onMove} />;
    }
    if (type === 'link' && data?.url) {
        return <LinkCard note={note} noteRoute={noteRoute} showShares={showShares} onMove={onMove} />;
    }
    return <TextCard note={note} noteRoute={noteRoute} showShares={showShares} onMove={onMove} />;
}

function flattenFolders(folders, prefix = '') {
    const result = [];
    for (const f of folders) {
        result.push({ id: f.id, name: prefix + f.name });
        if (f.children?.length) {
            result.push(...flattenFolders(f.children, prefix + f.name + ' / '));
        }
    }
    return result;
}

export default function NotesList({ folders, notes, currentFolderId, currentFolder, navigateRoute, noteRoute, updateRoute, storeRoute, folderStoreRoute, tags = [], currentTagId, showShares = false }) {
    const [newFolderOpen, setNewFolderOpen] = useState(false);
    const [renameFolderOpen, setRenameFolderOpen] = useState(false);
    const [moveNoteTarget, setMoveNoteTarget] = useState(null);
    const [moveFolderOpen, setMoveFolderOpen] = useState(false);

    const flatFolders = flattenFolders(folders);

    function navigateFolder(folderId) {
        router.visit(route(navigateRoute, folderId ? { folder: folderId } : {}));
    }

    function deleteFolder() {
        if (!currentFolder) return;
        if (!confirm('Удалить папку? Заметки из неё не удалятся, а переместятся в корень.')) return;
        router.delete(route('folders.destroy', currentFolder.id), {
            onSuccess: () => navigateFolder(currentFolder.parent_id),
        });
    }

    function moveNote(folderId) {
        if (!moveNoteTarget || !updateRoute) return;
        router.patch(route(updateRoute, moveNoteTarget.id), {
            title: moveNoteTarget.title,
            folder_id: folderId,
        }, { preserveScroll: true, onSuccess: () => setMoveNoteTarget(null) });
    }

    function moveFolder(newParentId) {
        if (!currentFolder) return;
        router.patch(route('folders.update', currentFolder.id), {
            parent_id: newParentId,
        }, { preserveScroll: true, onSuccess: () => setMoveFolderOpen(false) });
    }

    function filterByTag(tagId) {
        const params = {};
        if (currentFolderId) params.folder = currentFolderId;
        if (tagId) params.tag = tagId;
        router.visit(route(navigateRoute, params));
    }

    return (
        <div className="flex gap-6">
            <div className="hidden w-[200px] shrink-0 lg:block">
                <div className="flex items-center justify-between pb-2">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">Папки</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewFolderOpen(true)}>
                        <FolderPlus className="h-3.5 w-3.5" />
                    </Button>
                </div>
                <button
                    onClick={() => navigateFolder(null)}
                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-muted/50 ${
                        !currentFolderId ? 'bg-primary/10 font-medium text-primary' : 'text-foreground'
                    }`}
                >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span>Все заметки</span>
                </button>
                <FolderTree folders={folders} currentFolderId={currentFolderId} onNavigate={navigateFolder} />
            </div>

            <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    {currentFolder && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <button onClick={() => navigateFolder(currentFolder.parent_id)} className="hover:text-foreground">
                                {currentFolder.parent_id ? '...' : 'Все'}
                            </button>
                            <ChevronRight className="h-3 w-3" />
                            <span className="font-medium text-foreground">{currentFolder.name}</span>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="ml-1 h-6 w-6">
                                        <MoreHorizontal className="h-3.5 w-3.5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                    <DropdownMenuItem onClick={() => setRenameFolderOpen(true)}>
                                        <Pencil className="mr-2 h-3.5 w-3.5" />
                                        Переименовать
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setMoveFolderOpen(true)}>
                                        <FolderInput className="mr-2 h-3.5 w-3.5" />
                                        Переместить
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={deleteFolder} className="text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                                        Удалить папку
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    )}
                    <div className="ml-auto flex gap-2">
                        <Button size="sm" onClick={() => router.post(route(storeRoute), { title: 'Без названия', folder_id: currentFolderId })}>
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            Заметка
                        </Button>
                    </div>
                </div>

                {tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                        <button
                            onClick={() => filterByTag(null)}
                            className={`rounded-full px-2 py-0.5 text-xs transition-colors ${!currentTagId ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                        >
                            Все
                        </button>
                        {tags.map(tag => (
                            <button
                                key={tag.id}
                                onClick={() => filterByTag(tag.id)}
                                className="rounded-full px-2 py-0.5 text-xs font-medium transition-opacity"
                                style={currentTagId === tag.id
                                    ? { backgroundColor: tag.color, color: '#fff' }
                                    : { backgroundColor: tag.color + '20', color: tag.color }
                                }
                            >
                                {tag.name}
                            </button>
                        ))}
                    </div>
                )}

                {notes.length === 0 && (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                        Заметок пока нет
                    </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {notes.map(note => (
                        <NoteCard
                            key={note.id}
                            note={note}
                            noteRoute={noteRoute}
                            showShares={showShares}
                            onMove={updateRoute ? setMoveNoteTarget : undefined}
                        />
                    ))}
                </div>
            </div>

            <NewFolderDialog open={newFolderOpen} onOpenChange={setNewFolderOpen} parentId={currentFolderId} storeRoute={route(folderStoreRoute)} />
            {currentFolder && (
                <RenameFolderDialog open={renameFolderOpen} onOpenChange={setRenameFolderOpen} folder={currentFolder} />
            )}

            <Dialog open={!!moveNoteTarget} onOpenChange={(open) => { if (!open) setMoveNoteTarget(null); }}>
                <DialogContent className="sm:max-w-xs">
                    <DialogHeader><DialogTitle>Переместить заметку</DialogTitle></DialogHeader>
                    <div className="max-h-60 space-y-0.5 overflow-y-auto">
                        <button
                            onClick={() => moveNote(null)}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${!moveNoteTarget?.folder_id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                        >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            Корень (без папки)
                        </button>
                        {flatFolders.map(f => (
                            <button
                                key={f.id}
                                onClick={() => moveNote(f.id)}
                                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${moveNoteTarget?.folder_id === f.id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                            >
                                <Folder className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{f.name}</span>
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {currentFolder && (
                <Dialog open={moveFolderOpen} onOpenChange={setMoveFolderOpen}>
                    <DialogContent className="sm:max-w-xs">
                        <DialogHeader><DialogTitle>Переместить папку</DialogTitle></DialogHeader>
                        <div className="max-h-60 space-y-0.5 overflow-y-auto">
                            <button
                                onClick={() => moveFolder(null)}
                                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${!currentFolder.parent_id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                            >
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                Корень
                            </button>
                            {flatFolders.filter(f => f.id !== currentFolder.id).map(f => (
                                <button
                                    key={f.id}
                                    onClick={() => moveFolder(f.id)}
                                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${currentFolder.parent_id === f.id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                                >
                                    <Folder className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">{f.name}</span>
                                </button>
                            ))}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
