import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Avatar, AvatarFallback } from '@/Components/ui/avatar';
import { Separator } from '@/Components/ui/separator';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/Components/ui/select';
import { PageContent } from '@/Components/Container';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Copy, Link2, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function TeamNameForm({ team }) {
    const { data, setData, patch, processing, errors } = useForm({
        name: team.name,
    });

    function submit(e) {
        e.preventDefault();
        patch(route('teams.update'));
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Название команды</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="flex gap-3">
                    <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required className="max-w-xs" />
                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    <Button type="submit" disabled={processing} size="sm">Сохранить</Button>
                </form>
            </CardContent>
        </Card>
    );
}

function InviteByEmailForm() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        role: 'employee',
    });

    function submit(e) {
        e.preventDefault();
        post(route('teams.invite'), { onSuccess: () => reset() });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Пригласить по email</CardTitle>
                <CardDescription>Пользователь должен быть уже зарегистрирован в системе.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
                    <div className="space-y-2 flex-1 min-w-[200px]">
                        <Label htmlFor="invite_email">Email</Label>
                        <Input id="invite_email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="user@example.com" required />
                        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2 w-[160px]">
                        <Label>Роль</Label>
                        <Select value={data.role} onValueChange={(val) => setData('role', val)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="employee">Сотрудник</SelectItem>
                                <SelectItem value="admin">Админ</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button type="submit" disabled={processing} size="sm">
                        <UserPlus className="mr-1 h-3.5 w-3.5" />
                        Добавить
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function InviteLinkSection({ invites }) {
    const [role, setRole] = useState('employee');
    const [creating, setCreating] = useState(false);

    function createLink() {
        setCreating(true);
        router.post(route('teams.invite-link'), { role }, {
            onFinish: () => setCreating(false),
        });
    }

    function copyUrl(url) {
        navigator.clipboard.writeText(url);
        toast.success('Ссылка скопирована');
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Инвайт-ссылки</CardTitle>
                <CardDescription>Ссылку можно отправить в чат. По ней можно присоединиться к команде.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                    <div className="space-y-2 w-[160px]">
                        <Label>Роль</Label>
                        <Select value={role} onValueChange={setRole}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="employee">Сотрудник</SelectItem>
                                <SelectItem value="admin">Админ</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button size="sm" onClick={createLink} disabled={creating}>
                        <Link2 className="mr-1 h-3.5 w-3.5" />
                        Создать ссылку
                    </Button>
                </div>

                {invites.length > 0 && (
                    <div className="space-y-2">
                        {invites.map(inv => (
                            <div key={inv.id} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                                <code className="flex-1 truncate text-xs text-muted-foreground">{inv.url}</code>
                                <Badge variant="outline" className="text-xs">{inv.role === 'admin' ? 'Админ' : 'Сотрудник'}</Badge>
                                {inv.expires_at && <span className="text-[10px] text-muted-foreground">до {inv.expires_at}</span>}
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyUrl(inv.url)}>
                                    <Copy className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                    onClick={() => router.delete(route('teams.invite.delete', inv.id))}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function MembersSection({ members }) {
    const { auth } = usePage().props;

    function changeRole(userId, newRole) {
        router.patch(route('teams.members.role', userId), { role: newRole });
    }

    function removeMember(userId, name) {
        if (confirm(`Удалить ${name} из команды?`)) {
            router.delete(route('teams.members.remove', userId));
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Участники ({members.length})</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-1">
                    {members.map(m => (
                        <div key={m.id} className="flex items-center gap-3 rounded-md p-2 hover:bg-muted/10">
                            <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">{getInitials(m.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="truncate text-sm font-medium">{m.name}</p>
                                <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                            </div>
                            {m.id === auth.user.id ? (
                                <Badge variant="outline" className="text-xs">Вы</Badge>
                            ) : (
                                <>
                                    <Select value={m.role} onValueChange={(val) => changeRole(m.id, val)}>
                                        <SelectTrigger className="h-7 w-[130px] text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="employee">Сотрудник</SelectItem>
                                            <SelectItem value="admin">Админ</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                        onClick={() => removeMember(m.id, m.name)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export default function Settings({ team, members, invites }) {
    return (
        <AuthenticatedLayout
            header={<h1 className="text-sm font-semibold sm:text-base">Настройки команды</h1>}
        >
            <Head title="Настройки команды" />
            <PageContent className="max-w-3xl">
                <TeamNameForm team={team} />
                <MembersSection members={members} />
                <InviteByEmailForm />
                <InviteLinkSection invites={invites} />
            </PageContent>
        </AuthenticatedLayout>
    );
}
