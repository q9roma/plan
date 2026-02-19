import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import BlockEditor from '@/Components/BlockEditor';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/Components/ui/select';
import {
    Popover, PopoverContent, PopoverTrigger,
} from '@/Components/ui/popover';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/Components/ui/dialog';
import { Head, router, useForm } from '@inertiajs/react';
import { useState, useRef } from 'react';
import { ArrowLeft, FileText, Folder, FolderInput, Link2, MoreHorizontal, Save, Share2, Trash2, X } from 'lucide-react';
import TagInput from '@/Components/TagInput';
import Backlinks from '@/Components/Backlinks';

export default function NoteEdit({ note, sharedTo, teams, folders, allTags, backlinks }) {
    const { data, setData, patch, processing } = useForm({
        title: note.title,
        content: note.content || '',
        folder_id: note.folder_id,
    });

    const [shareTeamId, setShareTeamId] = useState('');
    const [moveOpen, setMoveOpen] = useState(false);
    const contentRef = useRef(note.content || '');

    function handleContentChange(content) {
        contentRef.current = content;
        setData(prev => ({ ...prev, content }));
    }

    function save() {
        patch(route('personal.notes.update', note.id), {
            preserveScroll: true,
            data: { title: data.title, content: contentRef.current, folder_id: data.folder_id },
        });
    }

    function handleMove(folderId) {
        router.patch(route('personal.notes.update', note.id), {
            title: data.title,
            content: contentRef.current,
            folder_id: folderId,
        }, { preserveScroll: true, onSuccess: () => setMoveOpen(false) });
    }

    function handleDelete() {
        if (confirm('Удалить заметку?')) {
            router.delete(route('personal.notes.destroy', note.id));
        }
    }

    function handleShare() {
        if (!shareTeamId) return;
        router.post(route('personal.notes.share', note.id), { team_id: parseInt(shareTeamId) }, {
            preserveScroll: true,
            onSuccess: () => setShareTeamId(''),
        });
    }

    function handleUnshare(teamId) {
        router.delete(route('personal.notes.unshare', [note.id, teamId]), { preserveScroll: true });
    }

    const availableTeams = teams.filter(t => !sharedTo.some(s => s.id === t.id));

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => router.visit(route('personal.notes'))}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <span className="flex-1 truncate text-sm font-medium text-muted-foreground">
                        {data.title || 'Без названия'}
                    </span>
                    <div className="flex items-center gap-1">
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                            {note.updated_at}
                        </span>
                        <Button onClick={save} disabled={processing} size="sm" variant="default" className="h-7 gap-1 px-2.5 text-xs">
                            <Save className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Сохранить</span>
                        </Button>

                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                    <Share2 className="h-3.5 w-3.5" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-72 p-3" align="end">
                                <p className="mb-2 text-xs font-semibold text-foreground">Шаринг в команды</p>
                                {sharedTo.length > 0 && (
                                    <div className="mb-2 flex flex-wrap gap-1.5">
                                        {sharedTo.map(team => (
                                            <Badge key={team.id} variant="secondary" className="gap-1 pr-1 text-xs">
                                                {team.name}
                                                <button onClick={() => handleUnshare(team.id)} className="ml-0.5 rounded-full hover:bg-muted">
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                                {availableTeams.length > 0 && (
                                    <div className="flex gap-1.5">
                                        <Select value={shareTeamId} onValueChange={setShareTeamId}>
                                            <SelectTrigger className="h-7 flex-1 text-xs">
                                                <SelectValue placeholder="Команда..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableTeams.map(t => (
                                                    <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Button size="sm" className="h-7 px-2 text-xs" onClick={handleShare} disabled={!shareTeamId}>
                                            Расшарить
                                        </Button>
                                    </div>
                                )}
                                {availableTeams.length === 0 && sharedTo.length === 0 && (
                                    <p className="text-xs text-muted-foreground">Нет команд для шаринга</p>
                                )}
                            </PopoverContent>
                        </Popover>

                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                    <MoreHorizontal className="h-3.5 w-3.5" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-48 p-1" align="end">
                                <button
                                    onClick={() => setMoveOpen(true)}
                                    className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted"
                                >
                                    <FolderInput className="h-3.5 w-3.5" />
                                    Переместить
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Удалить
                                </button>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
            }
        >
            <Head title={data.title || 'Заметка'} />
            <div className="mx-auto w-full max-w-3xl pt-10 pb-20">
                <div className="mb-2 px-[54px]">
                    <TagInput
                        noteId={note.id}
                        tagIds={note.tag_ids || []}
                        allTags={allTags || []}
                        createRoute="personal.tags.store"
                    />
                </div>
                <div className="px-[54px]">
                    <input
                        type="text"
                        value={data.title === 'Без названия' ? '' : data.title}
                        onChange={e => setData('title', e.target.value || 'Без названия')}
                        placeholder="Без названия"
                        className="mb-1 w-full border-0 bg-transparent p-0 text-4xl font-bold tracking-tight text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-0"
                    />
                </div>
                <BlockEditor
                    content={note.content}
                    onContentChange={handleContentChange}
                    noteId={note.id}
                    noteScope="personal"
                    noteRoute="personal.notes.show"
                />
                <div className="px-[54px]">
                    <Backlinks
                        links={backlinks || []}
                        routeName="personal.notes.show"
                    />
                </div>
            </div>

            <Dialog open={moveOpen} onOpenChange={setMoveOpen}>
                <DialogContent className="sm:max-w-xs">
                    <DialogHeader><DialogTitle>Переместить в папку</DialogTitle></DialogHeader>
                    <div className="space-y-0.5">
                        <button
                            onClick={() => handleMove(null)}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${!data.folder_id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                        >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            Корень (без папки)
                        </button>
                        {folders.map(f => (
                            <button
                                key={f.id}
                                onClick={() => handleMove(f.id)}
                                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted ${data.folder_id === f.id ? 'bg-primary/10 font-medium text-primary' : ''}`}
                            >
                                <Folder className="h-3.5 w-3.5 shrink-0" />
                                {f.name}
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}
