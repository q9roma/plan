import ApplicationLogo from '@/Components/ApplicationLogo';
import { FlashMessages } from '@/Components/FlashMessages';
import { Toaster } from '@/Components/ui/sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import {
    Popover, PopoverContent, PopoverTrigger,
} from '@/Components/ui/popover';
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
    SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
    SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail,
    SidebarSeparator, SidebarTrigger,
} from '@/Components/ui/sidebar';
import { Separator } from '@/Components/ui/separator';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, BookOpen, CalendarDays, CalendarHeart, Check, ChevronsUpDown, LogOut, NotebookPen, Plus, Settings, User as UserIcon, Vault } from 'lucide-react';
import { useState, useEffect } from 'react';

function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function isPersonalSpace() {
    try {
        return route().current('personal.*');
    } catch {
        return false;
    }
}

function TeamSwitcher() {
    const { currentTeam, teams } = usePage().props;
    const personal = isPersonalSpace();

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                {personal
                                    ? <UserIcon className="size-4" />
                                    : <ApplicationLogo className="size-4" />
                                }
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold">
                                    {personal ? 'Личное' : (currentTeam?.name ?? 'Нет команды')}
                                </span>
                                <span className="truncate text-xs text-sidebar-foreground/60">
                                    {personal ? 'Пространство' : 'Команда'}
                                </span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" side="bottom" align="start" sideOffset={4}>
                        <DropdownMenuItem className="gap-2" onClick={() => {
                            if (!personal) router.visit(route('personal.notes'));
                        }}>
                            <div className="flex size-6 items-center justify-center rounded-sm border text-xs">
                                <UserIcon className="size-3.5" />
                            </div>
                            <span className="flex-1">Личное</span>
                            {personal && <Check className="size-4" />}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs text-muted-foreground">Команды</DropdownMenuLabel>
                        {(teams ?? []).map(team => (
                            <DropdownMenuItem key={team.id} className="gap-2" onClick={() => {
                                if (personal || team.id !== currentTeam?.id) {
                                    router.post(route('teams.switch', team.id));
                                }
                            }}>
                                <div className="flex size-6 items-center justify-center rounded-sm border text-xs font-medium">
                                    {team.name[0]?.toUpperCase()}
                                </div>
                                <span className="flex-1 truncate">{team.name}</span>
                                {!personal && team.id === currentTeam?.id && <Check className="size-4" />}
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={route('teams.create')} className="gap-2">
                                <Plus className="size-4" />
                                Создать команду
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}

function PersonalNav() {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>Личное пространство</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={route().current('personal.notes') && !route().current('personal.notes.show')} tooltip="Заметки">
                            <Link href={route('personal.notes')}>
                                <NotebookPen />
                                <span>Заметки</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}

function TeamNav() {
    const { teamRole } = usePage().props;
    const isAdmin = teamRole === 'admin';

    return (
        <>
            <SidebarGroup>
                <SidebarGroupContent>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={route().current('dashboard')} tooltip="Календарь">
                                <Link href={route('dashboard')}>
                                    <CalendarDays />
                                    <span>Календарь</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={route().current('stashes.*')} tooltip="Тайники">
                                <Link href={route('stashes.index')}>
                                    <Vault />
                                    <span>Тайники</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
            {isAdmin && (
                <SidebarGroup>
                    <SidebarGroupLabel>Управление</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={route().current('teams.settings')} tooltip="Настройки команды">
                                    <Link href={route('teams.settings')}>
                                        <Settings />
                                        <span>Команда</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={route().current('holidays.*')} tooltip="Праздники">
                                    <Link href={route('holidays.index')}>
                                        <CalendarHeart />
                                        <span>Праздники</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            )}
        </>
    );
}

function AppSidebar() {
    const { auth } = usePage().props;
    const user = auth.user;
    const personal = isPersonalSpace();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <TeamSwitcher />
            </SidebarHeader>

            <SidebarSeparator />

            <SidebarContent>
                {personal ? <PersonalNav /> : <TeamNav />}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                                    <Avatar className="size-8 rounded-lg">
                                        {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
                                        <AvatarFallback className="rounded-lg text-xs">{getInitials(user.name)}</AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{user.name}</span>
                                        <span className="truncate text-xs">{user.email}</span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto size-4" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" side="top" align="start" sideOffset={4}>
                                <DropdownMenuLabel className="p-0 font-normal">
                                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                        <Avatar className="size-8 rounded-lg">
                                            {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
                                            <AvatarFallback className="rounded-lg text-xs">{getInitials(user.name)}</AvatarFallback>
                                        </Avatar>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-semibold">{user.name}</span>
                                            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href={route('profile.edit')} className="gap-2">
                                        <UserIcon className="size-4" />
                                        Профиль
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href={route('logout')} method="post" as="button" className="w-full gap-2">
                                        <LogOut className="size-4" />
                                        Выйти
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}

function NotificationBell() {
    const { unreadNotifications } = usePage().props;
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    async function loadNotifications() {
        setLoading(true);
        try {
            const res = await fetch(route('notifications.index'), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            const data = await res.json();
            setItems(data);
        } finally {
            setLoading(false);
        }
    }

    async function markAllRead() {
        await fetch(route('notifications.read'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
            },
        });
        setItems(prev => prev.map(n => ({ ...n, read_at: 'now' })));
    }

    useEffect(() => {
        if (open) loadNotifications();
    }, [open]);

    const personal = isPersonalSpace();

    return personal ? null : (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-8 w-8">
                    <Bell className="h-4 w-4" />
                    {unreadNotifications > 0 && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                            {unreadNotifications > 9 ? '9+' : unreadNotifications}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between border-b px-4 py-2.5">
                    <span className="text-sm font-semibold">Уведомления</span>
                    {items.some(n => !n.read_at) && (
                        <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={markAllRead}>
                            Прочитать все
                        </Button>
                    )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                    {loading && <p className="px-4 py-4 text-center text-sm text-muted-foreground">Загрузка...</p>}
                    {!loading && items.length === 0 && (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Нет уведомлений</p>
                    )}
                    {items.map(n => (
                        <div key={n.id} className={`border-b px-4 py-2.5 ${!n.read_at ? 'bg-primary/5' : ''}`}>
                            <p className="text-sm font-medium">{n.title}</p>
                            {n.body && <p className="text-xs text-muted-foreground">{n.body}</p>}
                            <p className="mt-0.5 text-[10px] text-muted-foreground/60">{n.created_at}</p>
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
                    <SidebarTrigger className="-ml-1" />
                    {header && (
                        <>
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <div className="flex-1">{header}</div>
                        </>
                    )}
                    <NotificationBell />
                </header>
                <div className="flex-1">{children}</div>
            </SidebarInset>
            <Toaster position="top-right" />
            <FlashMessages />
        </SidebarProvider>
    );
}
