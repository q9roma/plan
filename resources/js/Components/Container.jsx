import { cn } from '@/lib/utils';

export function Container({ className, children, ...props }) {
    return (
        <div className={cn('mx-auto w-full px-4 sm:px-6', className)} {...props}>
            {children}
        </div>
    );
}

export function PageContent({ className, children, ...props }) {
    return (
        <div className="py-6">
            <Container className={cn('space-y-6', className)} {...props}>
                {children}
            </Container>
        </div>
    );
}
