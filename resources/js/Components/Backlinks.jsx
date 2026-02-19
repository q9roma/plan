import { Link } from '@inertiajs/react';
import { ArrowUpLeft, Link2 } from 'lucide-react';

export default function Backlinks({ links = [], routeName }) {
    if (!links.length) return null;

    return (
        <div className="mt-10 border-t pt-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Link2 className="h-4 w-4" />
                Обратные ссылки
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs">
                    {links.length}
                </span>
            </div>
            <div className="flex flex-wrap gap-2">
                {links.map(link => (
                    <Link
                        key={link.id}
                        href={route(routeName, link.id)}
                        className="group inline-flex items-center gap-1.5 rounded-md bg-muted/50 px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                        <ArrowUpLeft className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100" />
                        {link.title || 'Без названия'}
                    </Link>
                ))}
            </div>
        </div>
    );
}
