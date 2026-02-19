import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageContent } from '@/Components/Container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Head } from '@inertiajs/react';
import AvatarUpload from './Partials/AvatarUpload';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-sm font-medium">Профиль</h2>}
        >
            <Head title="Профиль" />

            <PageContent className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Аватар</CardTitle>
                        <CardDescription>Загрузите фотографию. JPG, PNG, WebP или GIF до 5 МБ.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AvatarUpload />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Информация профиля</CardTitle>
                        <CardDescription>Обновите имя и email-адрес вашего аккаунта.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Изменить пароль</CardTitle>
                        <CardDescription>Используйте надёжный длинный пароль для безопасности аккаунта.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <UpdatePasswordForm />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Удалить аккаунт</CardTitle>
                        <CardDescription>После удаления все данные будут безвозвратно утеряны.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DeleteUserForm />
                    </CardContent>
                </Card>
            </PageContent>
        </AuthenticatedLayout>
    );
}
