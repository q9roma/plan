import { Button } from '@/Components/ui/button';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    function submit(e) {
        e.preventDefault();
        post(route('verification.send'));
    }

    return (
        <GuestLayout>
            <Head title="Подтверждение email" />

            <div className="mb-4 text-sm text-muted-foreground">
                Спасибо за регистрацию! Подтвердите email, перейдя по ссылке из письма.
                Если письмо не пришло, мы отправим повторно.
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-sm font-medium text-emerald-600">
                    Ссылка для подтверждения отправлена на ваш email.
                </div>
            )}

            <form onSubmit={submit}>
                <div className="flex items-center justify-between">
                    <Button disabled={processing}>Отправить повторно</Button>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="text-sm text-muted-foreground underline hover:text-foreground"
                    >
                        Выйти
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
