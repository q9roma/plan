import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import NotesList from '@/Components/NotesList';
import { PageContent } from '@/Components/Container';
import { Head } from '@inertiajs/react';

export default function Notes({ folders, notes, tags, currentFolderId, currentTagId, currentFolder }) {
    return (
        <AuthenticatedLayout
            header={<h1 className="text-sm font-semibold sm:text-base">Заметки</h1>}
        >
            <Head title="Заметки" />
            <PageContent>
                <NotesList
                    folders={folders}
                    notes={notes}
                    currentFolderId={currentFolderId}
                    currentFolder={currentFolder}
                    navigateRoute="personal.notes"
                    noteRoute="personal.notes.show"
                    updateRoute="personal.notes.update"
                    storeRoute="personal.notes.store"
                    folderStoreRoute="personal.folders.store"
                    tags={tags}
                    currentTagId={currentTagId}
                    showShares
                />
            </PageContent>
        </AuthenticatedLayout>
    );
}
