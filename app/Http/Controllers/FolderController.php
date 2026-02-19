<?php

namespace App\Http\Controllers;

use App\Models\Folder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FolderController extends Controller
{
    public function storePersonal(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        Folder::create([
            ...$validated,
            'user_id' => Auth::id(),
        ]);

        return back();
    }

    public function storeTeam(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'integer', 'exists:folders,id'],
        ]);

        Folder::create([
            ...$validated,
            'team_id' => Auth::user()->current_team_id,
        ]);

        return back();
    }

    public function update(Request $request, Folder $folder)
    {
        $this->authorizeFolder($folder);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'parent_id' => ['sometimes', 'nullable', 'integer', 'exists:folders,id'],
        ]);

        if (array_key_exists('parent_id', $validated)) {
            $newParentId = $validated['parent_id'];
            if ($newParentId == $folder->id) {
                abort(422, 'Папка не может быть вложена сама в себя.');
            }
            if ($newParentId && $this->isDescendant($folder, $newParentId)) {
                abort(422, 'Нельзя переместить папку в собственную подпапку.');
            }
        }

        $folder->update($validated);

        return back();
    }

    public function destroy(Folder $folder)
    {
        $this->authorizeFolder($folder);
        $folder->delete();

        return back();
    }

    private function isDescendant(Folder $folder, int $targetId): bool
    {
        $childIds = $folder->children()->pluck('id')->toArray();
        if (in_array($targetId, $childIds)) {
            return true;
        }
        foreach ($folder->children as $child) {
            if ($this->isDescendant($child, $targetId)) {
                return true;
            }
        }
        return false;
    }

    private function authorizeFolder(Folder $folder): void
    {
        $user = Auth::user();

        if ($folder->user_id && $folder->user_id !== $user->id) {
            abort(403);
        }

        if ($folder->team_id && $folder->team_id !== $user->current_team_id) {
            abort(403);
        }

        if ($folder->team_id && !$user->isTeamAdmin()) {
            abort(403);
        }
    }
}
