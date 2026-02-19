import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Head, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
    });

    function submit(e) {
        e.preventDefault();
        post(route('teams.store'));
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <Head title="Создать команду" />
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Создайте команду</CardTitle>
                    <CardDescription>
                        Команда — это ваше рабочее пространство. У каждой команды свои сотрудники, отпуска и праздники.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Название команды</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Например: Отдел разработки"
                                required
                                autoFocus
                            />
                            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                        </div>
                        <Button type="submit" className="w-full" disabled={processing}>
                            Создать
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
