<?php

namespace App\Http\Controllers;

use App\Models\Folder;
use App\Models\Note;
use App\Models\NoteShare;
use App\Models\NoteLink;
use App\Models\Tag;
use App\Services\NoteContentSanitizer;
use App\Services\NoteLinkSyncer;
use App\Services\NotePreviewExtractor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class NoteController extends Controller
{
    public function personalIndex(Request $request)
    {
        $user = Auth::user();
        $folderId = $request->query('folder');
        $tagId = $request->query('tag');

        $folders = Folder::personal($user->id)->roots()->orderBy('sort_order')->orderBy('name')->get()
            ->map(fn ($f) => $this->folderTree($f));

        $tags = Tag::personal($user->id)->orderBy('name')->get()
            ->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]);

        $notes = Note::personal($user->id)
            ->with('tags:id,name,color')
            ->when($folderId, fn ($q) => $q->where('folder_id', $folderId), fn ($q) => $q->whereNull('folder_id'))
            ->when($tagId, fn ($q) => $q->whereHas('tags', fn ($q2) => $q2->where('tags.id', $tagId)))
            ->orderByDesc('updated_at')
            ->get()
            ->map(function ($n) {
                $preview = NotePreviewExtractor::extract($n->content);
                return [
                    'id' => $n->id,
                    'title' => $n->title,
                    'excerpt' => $preview['excerpt'],
                    'preview_type' => $preview['type'],
                    'preview_data' => $preview['data'],
                    'folder_id' => $n->folder_id,
                    'tags' => $n->tags->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]),
                    'updated_at' => $n->updated_at->diffForHumans(),
                    'shares_count' => $n->shares()->count(),
                ];
            });

        $currentFolder = $folderId ? Folder::find($folderId) : null;

        return Inertia::render('Personal/Notes', [
            'folders' => $folders,
            'notes' => $notes,
            'tags' => $tags,
            'currentFolderId' => $folderId ? (int) $folderId : null,
            'currentTagId' => $tagId ? (int) $tagId : null,
            'currentFolder' => $currentFolder ? ['id' => $currentFolder->id, 'name' => $currentFolder->name, 'parent_id' => $currentFolder->parent_id] : null,
        ]);
    }

    public function personalShow(Note $note)
    {
        $user = Auth::user();
        if ($note->user_id !== $user->id || !$note->isPersonal()) abort(403);

        $teams = $user->teams()->select('teams.id', 'teams.name')->get();
        $sharedTo = $note->shares()->with('team:id,name')->get()->pluck('team');

        $folders = Folder::personal($user->id)->orderBy('name')->get()
            ->map(fn ($f) => ['id' => $f->id, 'name' => $f->name]);

        $allTags = Tag::personal($user->id)->orderBy('name')->get()
            ->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]);

        $noteTags = $note->tags()->pluck('tags.id');

        $backlinks = NoteLink::where('target_note_id', $note->id)
            ->with('sourceNote:id,title')
            ->get()
            ->map(fn ($l) => ['id' => $l->sourceNote->id, 'title' => $l->sourceNote->title])
            ->filter(fn ($l) => $l['title'])
            ->values();

        return Inertia::render('Personal/NoteEdit', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'folder_id' => $note->folder_id,
                'tag_ids' => $noteTags,
                'updated_at' => $note->updated_at->diffForHumans(),
            ],
            'sharedTo' => $sharedTo,
            'teams' => $teams,
            'folders' => $folders,
            'allTags' => $allTags,
            'backlinks' => $backlinks,
        ]);
    }

    public function personalStore(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:2000000'],
            'folder_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        $validated['content'] = NoteContentSanitizer::sanitize($validated['content'] ?? null);

        $note = Note::create([
            ...$validated,
            'user_id' => Auth::id(),
        ]);

        return redirect()->route('personal.notes.show', $note->id);
    }

    public function personalUpdate(Request $request, Note $note)
    {
        if ($note->user_id !== Auth::id() || !$note->isPersonal()) abort(403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:2000000'],
            'folder_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        $validated['content'] = NoteContentSanitizer::sanitize($validated['content'] ?? null);
        $validated['title'] = NotePreviewExtractor::suggestTitle($validated['title'], $validated['content']);

        $note->update($validated);
        NoteLinkSyncer::sync($note);

        return back();
    }

    public function personalDestroy(Note $note)
    {
        if ($note->user_id !== Auth::id() || !$note->isPersonal()) abort(403);

        $folderId = $note->folder_id;
        $note->delete();

        return redirect()->route('personal.notes', $folderId ? ['folder' => $folderId] : []);
    }

    public function share(Request $request, Note $note)
    {
        $user = Auth::user();
        if ($note->user_id !== $user->id || !$note->isPersonal()) abort(403);

        $validated = $request->validate([
            'team_id' => ['required', 'integer'],
        ]);

        if (!$user->teams()->where('teams.id', $validated['team_id'])->exists()) abort(403);

        NoteShare::firstOrCreate([
            'note_id' => $note->id,
            'team_id' => $validated['team_id'],
        ], [
            'shared_by' => $user->id,
        ]);

        return back()->with('flash', ['success' => 'Заметка расшарена.']);
    }

    public function unshare(Note $note, int $teamId)
    {
        if ($note->user_id !== Auth::id()) abort(403);

        NoteShare::where('note_id', $note->id)->where('team_id', $teamId)->delete();

        return back();
    }

    // --- Team stashes ---

    public function teamIndex(Request $request)
    {
        $user = Auth::user();
        $teamId = $user->current_team_id;
        $folderId = $request->query('folder');
        $tagId = $request->query('tag');

        $folders = Folder::forTeam($teamId)->roots()->orderBy('sort_order')->orderBy('name')->get()
            ->map(fn ($f) => $this->folderTree($f));

        $tags = Tag::forTeam($teamId)->orderBy('name')->get()
            ->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]);

        $teamNotes = Note::forTeam($teamId)
            ->with(['user' => fn ($q) => $q->select('id', 'name')->with('media'), 'tags:id,name,color'])
            ->when($folderId, fn ($q) => $q->where('folder_id', $folderId), fn ($q) => $q->whereNull('folder_id'))
            ->when($tagId, fn ($q) => $q->whereHas('tags', fn ($q2) => $q2->where('tags.id', $tagId)))
            ->orderByDesc('updated_at')
            ->get()
            ->map(function ($n) {
                $preview = NotePreviewExtractor::extract($n->content);
                return [
                    'id' => $n->id,
                    'title' => $n->title,
                    'excerpt' => $preview['excerpt'],
                    'preview_type' => $preview['type'],
                    'preview_data' => $preview['data'],
                    'folder_id' => $n->folder_id,
                    'tags' => $n->tags->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]),
                    'author' => $n->user?->name,
                    'author_avatar' => $n->user?->avatar_url,
                    'updated_at' => $n->updated_at->diffForHumans(),
                    'is_shared' => false,
                ];
            });

        $sharedNotes = collect();
        if (!$folderId) {
            $sharedNotes = NoteShare::where('team_id', $teamId)
                ->with(['note.user' => fn ($q) => $q->select('id', 'name')->with('media'), 'sharedBy:id,name'])
                ->get()
                ->map(function ($s) {
                    $preview = NotePreviewExtractor::extract($s->note->content);
                    return [
                        'id' => $s->note->id,
                        'title' => $s->note->title,
                        'excerpt' => $preview['excerpt'],
                        'preview_type' => $preview['type'],
                        'preview_data' => $preview['data'],
                        'folder_id' => null,
                        'author' => $s->note->user?->name,
                        'author_avatar' => $s->note->user?->avatar_url,
                        'shared_by' => $s->sharedBy?->name,
                        'updated_at' => $s->note->updated_at->diffForHumans(),
                        'is_shared' => true,
                    ];
                });
        }

        $currentFolder = $folderId ? Folder::find($folderId) : null;

        return Inertia::render('Stashes/Index', [
            'folders' => $folders,
            'notes' => $teamNotes->concat($sharedNotes)->values(),
            'tags' => $tags,
            'currentFolderId' => $folderId ? (int) $folderId : null,
            'currentTagId' => $tagId ? (int) $tagId : null,
            'currentFolder' => $currentFolder ? ['id' => $currentFolder->id, 'name' => $currentFolder->name, 'parent_id' => $currentFolder->parent_id] : null,
        ]);
    }

    public function teamShow(Note $note)
    {
        $user = Auth::user();
        $teamId = $user->current_team_id;

        $isTeamNote = $note->team_id === $teamId;
        $isShared = !$isTeamNote && NoteShare::where('note_id', $note->id)->where('team_id', $teamId)->exists();

        if (!$isTeamNote && !$isShared) abort(403);

        $canEdit = $isTeamNote;

        $folders = Folder::forTeam($teamId)->orderBy('name')->get()
            ->map(fn ($f) => ['id' => $f->id, 'name' => $f->name]);

        $allTags = Tag::forTeam($teamId)->orderBy('name')->get()
            ->map(fn ($t) => ['id' => $t->id, 'name' => $t->name, 'color' => $t->color]);

        $noteTags = $isTeamNote ? $note->tags()->pluck('tags.id') : collect();

        $backlinks = NoteLink::where('target_note_id', $note->id)
            ->with('sourceNote:id,title')
            ->get()
            ->map(fn ($l) => ['id' => $l->sourceNote->id, 'title' => $l->sourceNote->title])
            ->filter(fn ($l) => $l['title'])
            ->values();

        return Inertia::render('Stashes/NoteView', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'folder_id' => $note->folder_id,
                'tag_ids' => $noteTags,
                'author' => $note->user?->name,
                'updated_at' => $note->updated_at->diffForHumans(),
            ],
            'canEdit' => $canEdit,
            'isShared' => $isShared,
            'folders' => $folders,
            'allTags' => $allTags,
            'backlinks' => $backlinks,
        ]);
    }

    public function teamStore(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:2000000'],
            'folder_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        $validated['content'] = NoteContentSanitizer::sanitize($validated['content'] ?? null);

        $note = Note::create([
            ...$validated,
            'user_id' => Auth::id(),
            'team_id' => Auth::user()->current_team_id,
        ]);

        return redirect()->route('stashes.show', $note->id);
    }

    public function teamUpdate(Request $request, Note $note)
    {
        if ($note->team_id !== Auth::user()->current_team_id) abort(403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:2000000'],
            'folder_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        $validated['content'] = NoteContentSanitizer::sanitize($validated['content'] ?? null);
        $validated['title'] = NotePreviewExtractor::suggestTitle($validated['title'], $validated['content']);

        $note->update($validated);
        NoteLinkSyncer::sync($note);

        return back();
    }

    public function teamDestroy(Note $note)
    {
        $user = Auth::user();
        if ($note->team_id !== $user->current_team_id) abort(403);
        if ($note->user_id !== $user->id && !$user->isTeamAdmin()) abort(403);

        $folderId = $note->folder_id;
        $note->delete();

        return redirect()->route('stashes.index', $folderId ? ['folder' => $folderId] : []);
    }

    public function searchNotes(Request $request)
    {
        $user = Auth::user();
        $query = $request->query('q', '');
        $scope = $request->query('scope', 'personal');

        $notes = Note::query()
            ->select('id', 'title')
            ->when($scope === 'personal', fn ($q) => $q->personal($user->id))
            ->when($scope === 'team', fn ($q) => $q->forTeam($user->current_team_id))
            ->where('title', 'like', "%{$query}%")
            ->orderByDesc('updated_at')
            ->limit(10)
            ->get();

        return response()->json($notes);
    }

    private function folderTree(Folder $folder): array
    {
        return [
            'id' => $folder->id,
            'name' => $folder->name,
            'children' => $folder->children->map(fn ($c) => $this->folderTree($c))->toArray(),
        ];
    }
}
