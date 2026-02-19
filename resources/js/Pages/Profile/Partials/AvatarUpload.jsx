import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Button } from '@/Components/ui/button';
import { router, usePage } from '@inertiajs/react';
import { Camera, Trash2, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';

function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function AvatarUpload() {
    const user = usePage().props.auth.user;
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    async function handleUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        setError('');
        setUploading(true);

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await fetch(route('profile.avatar'), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
                body: formData,
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.message || 'Ошибка загрузки');
                return;
            }

            router.reload({ only: ['auth'] });
        } catch {
            setError('Ошибка сети');
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    }

    async function handleDelete() {
        setUploading(true);
        try {
            await fetch(route('profile.avatar.delete'), {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
            });
            router.reload({ only: ['auth'] });
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="flex items-center gap-6">
            <div className="relative group">
                <Avatar className="size-20">
                    {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
                    <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
                >
                    {uploading
                        ? <Loader2 className="size-5 animate-spin text-white" />
                        : <Camera className="size-5 text-white" />
                    }
                </button>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleUpload}
                />
            </div>
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                    >
                        {uploading ? <Loader2 className="mr-1 size-3.5 animate-spin" /> : null}
                        Загрузить
                    </Button>
                    {user.avatar_url && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            disabled={uploading}
                            className="text-destructive hover:text-destructive"
                        >
                            <Trash2 className="mr-1 size-3.5" />
                            Удалить
                        </Button>
                    )}
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
        </div>
    );
}
