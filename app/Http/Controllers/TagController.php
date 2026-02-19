<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TagController extends Controller
{
    public function storePersonal(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'color' => ['sometimes', 'string', 'max:7'],
        ]);

        $tag = Tag::create([
            ...$validated,
            'user_id' => Auth::id(),
        ]);

        return back()->with('flash', ['tag' => $tag]);
    }

    public function storeTeam(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'color' => ['sometimes', 'string', 'max:7'],
        ]);

        $tag = Tag::create([
            ...$validated,
            'team_id' => Auth::user()->current_team_id,
        ]);

        return back()->with('flash', ['tag' => $tag]);
    }

    public function update(Request $request, Tag $tag)
    {
        $this->authorizeTag($tag);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:50'],
            'color' => ['sometimes', 'string', 'max:7'],
        ]);

        $tag->update($validated);

        return back();
    }

    public function destroy(Tag $tag)
    {
        $this->authorizeTag($tag);
        $tag->delete();

        return back();
    }

    public function syncToNote(Request $request, int $noteId)
    {
        $validated = $request->validate([
            'tag_ids' => ['present', 'array'],
            'tag_ids.*' => ['integer', 'exists:tags,id'],
        ]);

        $note = \App\Models\Note::findOrFail($noteId);
        $user = Auth::user();

        if ($note->isPersonal()) {
            if ($note->user_id !== $user->id) abort(403);
            $allowedTagIds = Tag::personal($user->id)->pluck('id');
        } else {
            if ($note->team_id !== $user->current_team_id) abort(403);
            $allowedTagIds = Tag::forTeam($user->current_team_id)->pluck('id');
        }

        $safeIds = collect($validated['tag_ids'])->intersect($allowedTagIds);
        $note->tags()->sync($safeIds);

        return back();
    }

    private function authorizeTag(Tag $tag): void
    {
        $user = Auth::user();

        if ($tag->user_id && $tag->user_id !== $user->id) {
            abort(403);
        }

        if ($tag->team_id && $tag->team_id !== $user->current_team_id) {
            abort(403);
        }
    }
}
