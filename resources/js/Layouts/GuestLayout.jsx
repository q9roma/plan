import ApplicationLogo from '@/Components/ApplicationLogo';
import { Card, CardContent } from '@/Components/ui/card';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-muted/40 px-4 pt-6 sm:justify-center sm:px-6 sm:pt-0">
            <div>
                <Link href="/" className="flex items-center gap-2">
                    <ApplicationLogo className="h-12 w-12 text-primary" />
                    <span className="text-2xl font-bold">План</span>
                </Link>
            </div>

            <Card className="mt-6 w-full max-w-md">
                <CardContent className="p-6">
                    {children}
                </CardContent>
            </Card>
        </div>
    );
}
