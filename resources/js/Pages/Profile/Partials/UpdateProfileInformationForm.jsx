import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformationForm({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: user.name,
        email: user.email,
    });

    function submit(e) {
        e.preventDefault();
        patch(route('profile.update'));
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Имя</Label>
                <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    required
                    autoComplete="name"
                    autoFocus
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    required
                    autoComplete="username"
                />
                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            {mustVerifyEmail && user.email_verified_at === null && (
                <div>
                    <p className="text-sm text-muted-foreground">
                        Email не подтверждён.{' '}
                        <Link
                            href={route('verification.send')}
                            method="post"
                            as="button"
                            className="text-sm underline text-foreground hover:text-foreground/80"
                        >
                            Отправить ссылку повторно.
                        </Link>
                    </p>
                    {status === 'verification-link-sent' && (
                        <p className="mt-2 text-sm font-medium text-emerald-600">
                            Ссылка для подтверждения отправлена на ваш email.
                        </p>
                    )}
                </div>
            )}

            <div className="flex items-center gap-3 pt-2">
                <Button type="submit" disabled={processing}>Сохранить</Button>
                {recentlySuccessful && (
                    <span className="text-sm text-muted-foreground">Сохранено</span>
                )}
            </div>
        </form>
    );
}
