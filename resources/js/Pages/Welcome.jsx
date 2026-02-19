import ApplicationLogo from '@/Components/ApplicationLogo';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent } from '@/Components/ui/card';
import { Separator } from '@/Components/ui/separator';
import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Plus, Users } from 'lucide-react';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Планирование отпусков" />
            <div className="min-h-screen bg-background">
                <nav className="flex items-center justify-between border-b px-4 py-3 sm:px-6 lg:px-12">
                    <div className="flex items-center gap-2">
                        <ApplicationLogo className="h-7 w-7 text-foreground sm:h-8 sm:w-8" />
                        <span className="text-base font-bold sm:text-lg">План</span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        {auth.user ? (
                            <Button size="sm" asChild>
                                <Link href={route('dashboard')}>Открыть</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={route('login')}>Войти</Link>
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href={route('register')}>Регистрация</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </nav>

                <main className="flex flex-col items-center px-4 pt-12 pb-20 sm:px-6 sm:pt-20 sm:pb-32 lg:pt-32">
                    <div className="mx-auto max-w-2xl text-center">
                        <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1.5 text-xs sm:mb-8 sm:text-sm">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Управление отпусками команды
                        </Badge>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                            Кто в отпуске?{' '}
                            <span className="text-muted-foreground">
                                Видно сразу.
                            </span>
                        </h1>

                        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
                            Простой инструмент для команды: каждый сотрудник
                            отмечает свой отпуск, а руководитель видит общую
                            картину в календаре. Без заявок и согласований.
                        </p>

                        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                            {auth.user ? (
                                <Button size="lg" asChild>
                                    <Link href={route('dashboard')}>Перейти к календарю</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button size="lg" asChild>
                                        <Link href={route('register')}>Начать бесплатно</Link>
                                    </Button>
                                    <Button size="lg" variant="outline" asChild>
                                        <Link href={route('login')}>У меня есть аккаунт</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="mt-12 grid w-full max-w-4xl gap-3 sm:mt-20 sm:grid-cols-3 sm:gap-4">
                        {[
                            { icon: Plus, title: 'Отметь отпуск', text: 'Выбери даты начала и конца — готово. Без бумажек и согласований.' },
                            { icon: CalendarDays, title: 'Общий календарь', text: 'Вся команда на одном экране. Видно, кто когда в отпуске.' },
                            { icon: Users, title: 'Команда до 20 человек', text: 'Спроектирован для небольших команд. Ничего лишнего.' },
                        ].map(({ icon: Icon, title, text }) => (
                            <Card key={title} className="text-left">
                                <CardContent className="p-6">
                                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="font-semibold">{title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
