import { Badge, badgeVariants } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Popover, PopoverContent, PopoverTrigger,
} from '@/Components/ui/popover';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

const PALETTE = [
    { name: 'Серый', value: '#6b7280' },
    { name: 'Красный', value: '#ef4444' },
    { name: 'Оранжевый', value: '#f97316' },
    { name: 'Жёлтый', value: '#eab308' },
    { name: 'Зелёный', value: '#22c55e' },
    { name: 'Бирюзовый', value: '#06b6d4' },
    { name: 'Синий', value: '#3b82f6' },
    { name: 'Фиолетовый', value: '#8b5cf6' },
    { name: 'Розовый', value: '#ec4899' },
];

export default function TagInput({ noteId, tagIds = [], allTags = [], createRoute }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [creating, setCreating] = useState(false);
    const [newColor, setNewColor] = useState(PALETTE[0].value);

    const selectedTags = allTags.filter(t => tagIds.includes(t.id));

    const filtered = search.trim()
        ? allTags.filter(t => t.name.toLowerCase().includes(search.toLowerCase().trim()))
        : allTags;

    const exactMatch = allTags.some(t => t.name.toLowerCase() === search.toLowerCase().trim());

    function syncTags(newIds) {
        router.post(route('notes.tags.sync', noteId), { tag_ids: newIds }, { preserveScroll: true });
    }

    function toggleTag(tagId) {
        if (tagIds.includes(tagId)) {
            syncTags(tagIds.filter(id => id !== tagId));
        } else {
            syncTags([...tagIds, tagId]);
        }
    }

    function createTag() {
        const name = search.trim();
        if (!name || !createRoute) return;
        router.post(route(createRoute), { name, color: newColor }, {
            preserveScroll: true,
            onSuccess: () => {
                setSearch('');
                setCreating(false);
            },
        });
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {selectedTags.map(tag => (
                <Badge
                    key={tag.id}
                    className="py-1 pl-2.5 pr-1 text-sm"
                    style={{ backgroundColor: tag.color + '18', color: tag.color, borderColor: tag.color + '30' }}
                >
                    {tag.name}
                    <button
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className="ml-0.5 rounded-full opacity-60 transition-opacity hover:opacity-100"
                    >
                        <X className="size-3" />
                    </button>
                </Badge>
            ))}

            <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setSearch(''); setCreating(false); } }}>
                <PopoverTrigger
                    className={cn(
                        badgeVariants({ variant: 'outline' }),
                        'py-1 pl-2 pr-2.5 text-sm text-muted-foreground cursor-pointer hover:bg-accent hover:text-accent-foreground',
                    )}
                >
                    <Plus className="size-3" />
                    {selectedTags.length === 0 ? 'Добавить тег' : ''}
                </PopoverTrigger>
                <PopoverContent className="w-60 p-0" align="start">
                    {!creating ? (
                        <>
                            <div className="border-b p-2">
                                <Input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Поиск или создать..."
                                    className="h-8"
                                    autoFocus
                                    onKeyDown={e => {
                                        if (e.key === 'Enter' && search.trim() && !exactMatch) {
                                            e.preventDefault();
                                            setCreating(true);
                                        }
                                    }}
                                />
                            </div>
                            <div className="max-h-52 overflow-y-auto p-1">
                                {filtered.length === 0 && !search.trim() && (
                                    <p className="px-2 py-4 text-center text-sm text-muted-foreground">Тегов пока нет</p>
                                )}
                                {filtered.map(tag => {
                                    const isSelected = tagIds.includes(tag.id);
                                    return (
                                        <button
                                            key={tag.id}
                                            onClick={() => toggleTag(tag.id)}
                                            className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
                                        >
                                            <span
                                                className="h-3 w-3 shrink-0 rounded-sm"
                                                style={{ backgroundColor: tag.color }}
                                            />
                                            <span className="flex-1 truncate text-left">{tag.name}</span>
                                            {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                                        </button>
                                    );
                                })}
                                {search.trim() && !exactMatch && (
                                    <button
                                        onClick={() => setCreating(true)}
                                        className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-primary transition-colors hover:bg-muted"
                                    >
                                        <Plus className="h-3.5 w-3.5 shrink-0" />
                                        Создать «{search.trim()}»
                                    </button>
                                )}
                            </div>
                            {!search.trim() && (
                                <div className="border-t p-1">
                                    <button
                                        onClick={() => setCreating(true)}
                                        className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Новый тег
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="space-y-3 p-3">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Название</label>
                                <Input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Название тега"
                                    className="h-8"
                                    autoFocus
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') { e.preventDefault(); createTag(); }
                                        if (e.key === 'Escape') setCreating(false);
                                    }}
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium">Цвет</label>
                                <div className="flex flex-wrap gap-2">
                                    {PALETTE.map(c => (
                                        <button
                                            key={c.value}
                                            onClick={() => setNewColor(c.value)}
                                            className="relative h-7 w-7 rounded-full transition-transform hover:scale-110"
                                            style={{ backgroundColor: c.value }}
                                            title={c.name}
                                        >
                                            {newColor === c.value && (
                                                <Check className="absolute inset-0 m-auto h-4 w-4 text-white" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-2 pt-1">
                                <Button size="sm" className="h-8 flex-1" onClick={createTag} disabled={!search.trim()}>
                                    Создать
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8" onClick={() => setCreating(false)}>
                                    Назад
                                </Button>
                            </div>
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}
