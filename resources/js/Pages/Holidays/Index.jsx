import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Card } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import {
    Dialog, DialogContent, DialogDescription,
    DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose,
} from '@/Components/ui/dialog';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/Components/ui/select';
import { PageContent } from '@/Components/Container';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CalendarHeart, Pencil, Plus, Trash2 } from 'lucide-react';

function AddHolidayDialog() {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        date: '',
        name: '',
        type: 'holiday',
    });

    function submit(e) {
        e.preventDefault();
        post(route('holidays.store'), {
            onSuccess: () => { reset(); setOpen(false); },
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Добавить</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>Новый праздник / сокращённый день</DialogTitle>
                        <DialogDescription>Укажите дату и название.</DialogDescription>
                    </DialogHeader>
                    <div className="mt-4 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="h_date">Дата</Label>
                            <Input id="h_date" type="date" value={data.date} onChange={(e) => setData('date', e.target.value)} required />
                            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="h_name">Название</Label>
                            <Input id="h_name" value={data.name} onChange={(e) => setData('name', e.target.value)} required placeholder="Новый год" />
                            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Тип</Label>
                            <Select value={data.type} onValueChange={(val) => setData('type', val)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="holiday">Выходной</SelectItem>
                                    <SelectItem value="short">Сокращённый день</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="mt-6">
                        <DialogClose asChild><Button type="button" variant="outline">Отмена</Button></DialogClose>
                        <Button type="submit" disabled={processing}>Добавить</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function EditHolidayDialog({ holiday, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({
        date: holiday.date,
        name: holiday.name,
        type: holiday.type,
    });

    function submit(e) {
        e.preventDefault();
        patch(route('holidays.update', holiday.id), {
            onSuccess: () => onClose(),
        });
    }

    function handleDelete() {
        if (confirm('Удалить?')) {
            router.delete(route('holidays.destroy', holiday.id), {
                onSuccess: () => onClose(),
            });
        }
    }

    return (
        <DialogContent className="sm:max-w-md">
            <form onSubmit={submit}>
                <DialogHeader>
                    <DialogTitle>Редактировать</DialogTitle>
                </DialogHeader>
                <div className="mt-4 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="eh_date">Дата</Label>
                        <Input id="eh_date" type="date" value={data.date} onChange={(e) => setData('date', e.target.value)} required />
                        {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="eh_name">Название</Label>
                        <Input id="eh_name" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Тип</Label>
                        <Select value={data.type} onValueChange={(val) => setData('type', val)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="holiday">Выходной</SelectItem>
                                <SelectItem value="short">Сокращённый день</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter className="mt-6">
                    <Button type="button" variant="destructive" size="sm" onClick={handleDelete} className="mr-auto">
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Удалить
                    </Button>
                    <DialogClose asChild><Button type="button" variant="outline">Отмена</Button></DialogClose>
                    <Button type="submit" disabled={processing}>Сохранить</Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}

export default function Index({ holidays }) {
    const [editing, setEditing] = useState(null);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-2">
                    <h1 className="text-sm font-semibold sm:text-base">Рабочий календарь</h1>
                    <AddHolidayDialog />
                </div>
            }
        >
            <Head title="Рабочий календарь" />

            <PageContent>
                <Card className="overflow-hidden">
                    <div className="px-4 py-2.5 border-b text-xs text-muted-foreground sm:text-sm">
                        {holidays.length} {holidays.length === 1 ? 'день' : holidays.length < 5 ? 'дня' : 'дней'}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Дата</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Название</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Тип</th>
                                    <th className="w-[50px]" />
                                </tr>
                            </thead>
                            <tbody>
                                {holidays.length === 0 && (
                                    <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Нет праздников</td></tr>
                                )}
                                {holidays.map(h => (
                                    <tr key={h.id} className="border-b hover:bg-muted/10">
                                        <td className="px-4 py-2.5 font-medium">{h.date_formatted}</td>
                                        <td className="px-4 py-2.5">{h.name}</td>
                                        <td className="px-4 py-2.5">
                                            <Badge variant={h.type === 'holiday' ? 'destructive' : 'secondary'}>
                                                {h.type === 'holiday' ? 'Выходной' : 'Сокращённый'}
                                            </Badge>
                                        </td>
                                        <td className="px-2 py-2.5">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                                onClick={() => setEditing(h)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </PageContent>

            <Dialog open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null); }}>
                {editing && (
                    <EditHolidayDialog
                        key={editing.id}
                        holiday={editing}
                        onClose={() => setEditing(null)}
                    />
                )}
            </Dialog>
        </AuthenticatedLayout>
    );
}
