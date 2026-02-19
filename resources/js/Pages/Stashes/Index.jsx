import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import NotesList from '@/Components/NotesList';
import { PageContent } from '@/Components/Container';
import { Head } from '@inertiajs/react';

export default function Index({ folders, notes, tags, currentFolderId, currentTagId, currentFolder }) {
    return (
        <AuthenticatedLayout
            header={<h1 className="text-sm font-semibold sm:text-base">Тайники</h1>}
        >
            <Head title="Тайники" />
            <PageContent>
                <NotesList
                    folders={folders}
                    notes={notes}
                    currentFolderId={currentFolderId}
                    currentFolder={currentFolder}
                    navigateRoute="stashes.index"
                    noteRoute="stashes.show"
                    updateRoute="stashes.update"
                    storeRoute="stashes.store"
                    folderStoreRoute="stashes.folders.store"
                    tags={tags}
                    currentTagId={currentTagId}
                />
            </PageContent>
        </AuthenticatedLayout>
    );
}
