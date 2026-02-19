import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Card } from '@/Components/ui/card';
import { Separator } from '@/Components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import {
    Dialog, DialogContent, DialogDescription,
    DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose,
} from '@/Components/ui/dialog';
import {
    Tooltip, TooltipContent, TooltipTrigger,
} from '@/Components/ui/tooltip';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { PageContent } from '@/Components/Container';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

const ABSENCE_TYPES = {
    vacation: { label: 'Отпуск', color: 'bg-blue-500' },
    dayoff: { label: 'Дейофф', color: 'bg-amber-500' },
    sick: { label: 'Болею', color: 'bg-rose-500' },
};

const MONTH_NAMES = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

function getBarColor(type) {
    return ABSENCE_TYPES[type]?.color || 'bg-blue-500';
}

function getTypeLabel(type) {
    return ABSENCE_TYPES[type]?.label || type;
}

function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function daysInMonth(y, m) {
    return new Date(y, m, 0).getDate();
}

function dateStr(y, m, d) {
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function toInputDate(ds) {
    return ds ? ds.split('T')[0] : '';
}

function formatDateShort(ds) {
    return new Date(ds).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function formatDate(ds) {
    return new Date(ds).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function nextMonth(m, y) {
    return m === 12 ? { m: 1, y: y + 1 } : { m: m + 1, y };
}

function MonthNavigator({ month, year }) {
    function go(m, y) {
        if (m < 1) { m = 12; y--; }
        if (m > 12) { m = 1; y++; }
        router.get(route('dashboard'), { month: m, year: y }, { preserveState: true });
    }

    const nm = nextMonth(month, year);

    return (
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => go(month - 1, year)}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-center text-sm font-semibold sm:text-base">
                {MONTH_NAMES[month - 1]} — {MONTH_NAMES[nm.m - 1]} {nm.y !== year ? nm.y : ''} {year}
            </span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => go(month + 1, year)}>
                <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                size="sm"
                className="ml-1 hidden sm:inline-flex"
                onClick={() => {
                    const now = new Date();
                    go(now.getMonth() + 1, now.getFullYear());
                }}
            >
                Сегодня
            </Button>
        </div>
    );
}

function AddVacationDialog() {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        type: 'vacation',
        start_date: '',
        end_date: '',
        note: '',
    });

    function submit(e) {
        e.preventDefault();
        post(route('vacations.store'), {
            onSuccess: () => { reset(); setOpen(false); },
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Добавить отпуск</span>
                    <span className="sm:hidden">Добавить</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>Новый отпуск</DialogTitle>
                        <DialogDescription>Укажите даты и при необходимости добавьте примечание.</DialogDescription>
                    </DialogHeader>
                    <div className="mt-4 space-y-4">
                        <div className="space-y-2">
                            <Label>Тип</Label>
                            <Select value={data.type} onValueChange={(val) => setData('type', val)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {Object.entries(ABSENCE_TYPES).map(([key, { label }]) => (
                                        <SelectItem key={key} value={key}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="add_start">Начало</Label>
                                <Input id="add_start" type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} required />
                                {errors.start_date && <p className="text-xs text-destructive">{errors.start_date}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="add_end">Конец</Label>
                                <Input id="add_end" type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} min={data.start_date} required />
                                {errors.end_date && <p className="text-xs text-destructive">{errors.end_date}</p>}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="add_note">Примечание</Label>
                            <Input id="add_note" value={data.note} onChange={(e) => setData('note', e.target.value)} placeholder="Необязательно" maxLength={255} />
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

function EditVacationDialog({ vacation, userName, canEdit, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({
        type: vacation.type || 'vacation',
        start_date: toInputDate(vacation.start_date),
        end_date: toInputDate(vacation.end_date),
        note: vacation.note || '',
    });

    function submit(e) {
        e.preventDefault();
        patch(route('vacations.update', vacation.id), {
            onSuccess: () => onClose(),
        });
    }

    function handleDelete() {
        if (confirm('Удалить этот отпуск?')) {
            router.delete(route('vacations.destroy', vacation.id), {
                onSuccess: () => onClose(),
            });
        }
    }

    return (
        <DialogContent className="sm:max-w-md">
            <form onSubmit={submit}>
                <DialogHeader>
                    <DialogTitle>{canEdit ? 'Редактировать отпуск' : 'Просмотр отпуска'}</DialogTitle>
                    <DialogDescription>{userName}</DialogDescription>
                </DialogHeader>
                <div className="mt-4 space-y-4">
                    <div className="space-y-2">
                        <Label>Тип</Label>
                        <Select value={data.type} onValueChange={(val) => setData('type', val)} disabled={!canEdit}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {Object.entries(ABSENCE_TYPES).map(([key, { label }]) => (
                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit_start">Начало</Label>
                            <Input id="edit_start" type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} required disabled={!canEdit} />
                            {errors.start_date && <p className="text-xs text-destructive">{errors.start_date}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit_end">Конец</Label>
                            <Input id="edit_end" type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} min={data.start_date} required disabled={!canEdit} />
                            {errors.end_date && <p className="text-xs text-destructive">{errors.end_date}</p>}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit_note">Примечание</Label>
                        <Input id="edit_note" value={data.note} onChange={(e) => setData('note', e.target.value)} placeholder="Необязательно" maxLength={255} disabled={!canEdit} />
                    </div>
                </div>
                <DialogFooter className="mt-6">
                    {canEdit && (
                        <Button type="button" variant="destructive" size="sm" onClick={handleDelete} className="mr-auto">
                            <Trash2 className="mr-1 h-3.5 w-3.5" />
                            Удалить
                        </Button>
                    )}
                    <DialogClose asChild><Button type="button" variant="outline">Отмена</Button></DialogClose>
                    {canEdit && <Button type="submit" disabled={processing}>Сохранить</Button>}
                </DialogFooter>
            </form>
        </DialogContent>
    );
}

function MonthBlock({ monthNum, year, users, vacations, holidays, isCurrentMonth, auth, teamRole, onEditVacation }) {
    const total = daysInMonth(year, monthNum);
    const today = new Date();
    const todayDay = today.getDate();
    const todayMonth = today.getMonth() + 1;
    const todayYear = today.getFullYear();
    const isTodayMonth = todayMonth === monthNum && todayYear === year;

    const monthStartStr = dateStr(year, monthNum, 1);
    const monthEndStr = dateStr(year, monthNum, total);

    const holidayMap = useMemo(() => {
        const map = {};
        (holidays || []).forEach(h => { map[h.date] = h; });
        return map;
    }, [holidays]);

    const days = Array.from({ length: total }, (_, i) => {
        const d = i + 1;
        const dow = new Date(year, monthNum - 1, d).getDay();
        const ds = dateStr(year, monthNum, d);
        const holiday = holidayMap[ds];
        return {
            d,
            isWeekend: dow === 0 || dow === 6,
            isToday: isTodayMonth && d === todayDay,
            isHoliday: holiday?.type === 'holiday',
            isShort: holiday?.type === 'short',
            holidayName: holiday?.name,
        };
    });

    const userVacMap = useMemo(() => {
        const map = {};
        users.forEach(u => { map[u.id] = []; });
        vacations.forEach(v => {
            if (!map[v.user_id]) return;
            const vs = v.start_date.split('T')[0];
            const ve = v.end_date.split('T')[0];
            if (vs <= monthEndStr && ve >= monthStartStr) {
                map[v.user_id].push(v);
            }
        });
        return map;
    }, [users, vacations, monthStartStr, monthEndStr]);

    function barStyle(vacation) {
        const vs = vacation.start_date.split('T')[0];
        const ve = vacation.end_date.split('T')[0];

        const startDay = vs < monthStartStr ? 1 : parseInt(vs.split('-')[2], 10);
        const endDay = ve > monthEndStr ? total : parseInt(ve.split('-')[2], 10);

        const leftPct = ((startDay - 1) / total) * 100;
        const widthPct = ((endDay - startDay + 1) / total) * 100;

        const roundL = vs >= monthStartStr;
        const roundR = ve <= monthEndStr;

        return {
            left: `calc(${leftPct}% + 2px)`,
            width: `calc(${widthPct}% - 4px)`,
            borderRadius: `${roundL ? 9999 : 0}px ${roundR ? 9999 : 0}px ${roundR ? 9999 : 0}px ${roundL ? 9999 : 0}px`,
        };
    }

    return (
        <div>
            <div className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold border-b ${isCurrentMonth ? 'bg-primary/5 text-foreground' : 'bg-muted/30 text-muted-foreground'}`}>
                {MONTH_NAMES[monthNum - 1]} {year}
            </div>

            <div className="flex border-b">
                <div className="w-[140px] shrink-0 border-r sm:w-[180px]" />
                <div className="flex flex-1">
                    {days.map(({ d, isWeekend, isToday, isHoliday, isShort, holidayName }) => (
                        <Tooltip key={d}>
                            <TooltipTrigger asChild>
                                <div
                                    className={`flex-1 text-center py-1 text-[10px] font-medium ${
                                        isToday
                                            ? 'bg-primary text-primary-foreground'
                                            : isHoliday
                                              ? 'text-destructive bg-destructive/10'
                                              : isShort
                                                ? 'text-amber-600 bg-amber-50'
                                                : isWeekend
                                                  ? 'text-muted-foreground/40 bg-muted/30'
                                                  : 'text-muted-foreground/60'
                                    }`}
                                >
                                    {d}
                                </div>
                            </TooltipTrigger>
                            {holidayName && <TooltipContent><p className="text-xs">{holidayName}</p></TooltipContent>}
                        </Tooltip>
                    ))}
                </div>
            </div>

            {users.map(user => {
                const uv = userVacMap[user.id] || [];

                return (
                    <div key={user.id} className="flex border-b border-border/30 hover:bg-muted/10" style={{ height: 36 }}>
                        <div className="w-[140px] shrink-0 px-2 flex items-center gap-1.5 border-r bg-card sm:w-[180px] sm:px-3 sm:gap-2">
                            <Avatar className="h-5 w-5 shrink-0 sm:h-6 sm:w-6">
                                {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
                                <AvatarFallback className="text-[9px] sm:text-[10px]">{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <span className="truncate text-xs font-medium sm:text-sm">{user.name}</span>
                        </div>
                        <div className="relative flex-1">
                            <div className="absolute inset-0 flex pointer-events-none">
                                {days.map(({ d, isWeekend, isHoliday }) => (
                                    <div
                                        key={d}
                                        className={`flex-1 border-r border-border/10 ${isHoliday ? 'bg-destructive/5' : isWeekend ? 'bg-muted/15' : ''}`}
                                    />
                                ))}
                            </div>

                            {isTodayMonth && (
                                <div
                                    className="absolute top-0 bottom-0 z-[5] w-px bg-primary/30 pointer-events-none"
                                    style={{ left: `${((todayDay - 0.5) / total) * 100}%` }}
                                />
                            )}

                            {uv.map(vacation => {
                                const canEdit = auth.user.id === vacation.user_id || teamRole === 'admin';
                                const color = getBarColor(vacation.type);
                                return (
                                    <Tooltip key={vacation.id}>
                                        <TooltipTrigger asChild>
                                            <div
                                                className={`absolute z-[3] ${color} opacity-80 hover:opacity-100 transition-opacity ${canEdit ? 'cursor-pointer' : 'cursor-default'}`}
                                                style={{ ...barStyle(vacation), top: 6, height: 24 }}
                                                onClick={() => onEditVacation(vacation, user.name)}
                                            />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="font-medium">{user.name}</p>
                                            <p className="text-xs">{getTypeLabel(vacation.type)}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatDateShort(vacation.start_date)} — {formatDateShort(vacation.end_date)}
                                            </p>
                                            {vacation.note && <p className="text-xs mt-1">{vacation.note}</p>}
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function VacationTable({ vacations, auth, teamRole, onEditVacation }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b">
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">Сотрудник</th>
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">Тип</th>
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">Начало</th>
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">Конец</th>
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">Примечание</th>
                        <th className="w-[80px]" />
                    </tr>
                </thead>
                <tbody>
                    {vacations.length === 0 && (
                        <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Нет отпусков</td></tr>
                    )}
                    {vacations.map(v => {
                        const canEdit = auth.user.id === v.user_id || teamRole === 'admin';
                        return (
                            <tr key={v.id} className="border-b hover:bg-muted/10">
                                <td className="px-4 py-2">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-6 w-6">
                                            {v.user?.avatar_url && <AvatarImage src={v.user.avatar_url} alt={v.user.name} />}
                                            <AvatarFallback className="text-[10px]">{getInitials(v.user?.name || '?')}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{v.user?.name}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-2">
                                    <Badge variant="outline" className="text-xs">
                                        <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${getBarColor(v.type)}`} />
                                        {getTypeLabel(v.type)}
                                    </Badge>
                                </td>
                                <td className="px-4 py-2">{formatDate(v.start_date)}</td>
                                <td className="px-4 py-2">{formatDate(v.end_date)}</td>
                                <td className="px-4 py-2 text-muted-foreground">{v.note || '—'}</td>
                                <td className="px-2 py-2">
                                    <div className="flex gap-1">
                                        {canEdit && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                                onClick={() => onEditVacation(v, v.user?.name)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                        )}
                                        {canEdit && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                                onClick={() => {
                                                    if (confirm('Удалить этот отпуск?')) {
                                                        router.delete(route('vacations.destroy', v.id));
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default function Index({ vacations, users, holidays, month, year }) {
    const { auth, teamRole } = usePage().props;
    const [tab, setTab] = useState('calendar');
    const [editingVacation, setEditingVacation] = useState(null);
    const [editingUserName, setEditingUserName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const nm = nextMonth(month, year);

    const filteredUsers = useMemo(() => {
        if (!searchQuery.trim()) return users;
        const q = searchQuery.toLowerCase();
        return users.filter(u => u.name.toLowerCase().includes(q));
    }, [users, searchQuery]);

    const filteredVacations = useMemo(() => {
        if (!searchQuery.trim()) return vacations;
        const ids = new Set(filteredUsers.map(u => u.id));
        return vacations.filter(v => ids.has(v.user_id));
    }, [vacations, filteredUsers, searchQuery]);

    function openEdit(vacation, userName) {
        setEditingVacation(vacation);
        setEditingUserName(userName || '');
    }

    function closeEdit() {
        setEditingVacation(null);
        setEditingUserName('');
    }

    const canEditSelected = editingVacation
        ? auth.user.id === editingVacation.user_id || teamRole === 'admin'
        : false;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-2">
                    <MonthNavigator month={month} year={year} />
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                            <a href={route('vacations.export')}>
                                <Download className="mr-1 h-3.5 w-3.5" />
                                CSV
                            </a>
                        </Button>
                        <AddVacationDialog />
                    </div>
                </div>
            }
        >
            <Head title={`${MONTH_NAMES[month - 1]} ${year} — Отпуска`} />

            <PageContent>
                <Card className="overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                            <span>{filteredUsers.length} сотр.</span>
                            <Separator orientation="vertical" className="h-3.5" />
                            <span>{filteredVacations.length} записей</span>
                            <Separator orientation="vertical" className="hidden h-3.5 sm:block" />
                            <div className="hidden items-center gap-3 sm:flex">
                                {Object.entries(ABSENCE_TYPES).map(([key, { label, color }]) => (
                                    <span key={key} className="flex items-center gap-1">
                                        <span className={`inline-block h-2 w-2 rounded-full ${color}`} />
                                        <span className="text-xs">{label}</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Поиск..."
                                    className="h-7 w-[140px] pl-7 pr-7 text-xs sm:w-[180px]"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-1">
                                <Button variant={tab === 'calendar' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs" onClick={() => setTab('calendar')}>
                                    <CalendarDays className="mr-1 h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Таймлайн</span>
                                </Button>
                                <Button variant={tab === 'table' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs" onClick={() => setTab('table')}>
                                    <span className="hidden sm:inline">Таблица</span>
                                    <span className="sm:hidden">Табл.</span>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {tab === 'calendar' && (
                        <div>
                            <MonthBlock monthNum={month} year={year} users={filteredUsers} vacations={filteredVacations} holidays={holidays} isCurrentMonth auth={auth} teamRole={teamRole} onEditVacation={openEdit} />
                            <MonthBlock monthNum={nm.m} year={nm.y} users={filteredUsers} vacations={filteredVacations} holidays={holidays} isCurrentMonth={false} auth={auth} teamRole={teamRole} onEditVacation={openEdit} />
                        </div>
                    )}

                    {tab === 'table' && (
                        <VacationTable vacations={filteredVacations} auth={auth} teamRole={teamRole} onEditVacation={openEdit} />
                    )}
                </Card>
            </PageContent>

            <Dialog open={!!editingVacation} onOpenChange={(open) => { if (!open) closeEdit(); }}>
                {editingVacation && (
                    <EditVacationDialog
                        key={editingVacation.id}
                        vacation={editingVacation}
                        userName={editingUserName}
                        canEdit={canEditSelected}
                        onClose={closeEdit}
                    />
                )}
            </Dialog>
        </AuthenticatedLayout>
    );
}
