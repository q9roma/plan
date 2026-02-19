<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UploadController extends Controller
{
    public function avatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        $user = $request->user();
        $user->addMediaFromRequest('avatar')
            ->toMediaCollection('avatar');

        return response()->json([
            'url' => $user->fresh()->avatar_url,
        ]);
    }

    public function deleteAvatar(Request $request): JsonResponse
    {
        $request->user()->clearMediaCollection('avatar');

        return response()->json(['ok' => true]);
    }

    public function noteImage(Request $request, Note $note): JsonResponse
    {
        $this->authorizeNoteAccess($note);

        $request->validate([
            'file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:10240'],
        ]);

        $media = $note->addMediaFromRequest('file')
            ->toMediaCollection('images');

        return response()->json([
            'url' => $media->getUrl('preview'),
        ]);
    }

    public function noteAttachment(Request $request, Note $note): JsonResponse
    {
        $this->authorizeNoteAccess($note);

        $request->validate([
            'file' => ['required', 'file', 'max:20480'],
        ]);

        $forbidden = ['php', 'phtml', 'php3', 'php4', 'php5', 'phar', 'exe', 'bat', 'cmd', 'sh', 'js', 'html', 'htm', 'svg'];
        $ext = strtolower($request->file('file')->getClientOriginalExtension());
        if (in_array($ext, $forbidden)) {
            return response()->json(['message' => 'Этот тип файла запрещён.'], 422);
        }

        $media = $note->addMediaFromRequest('file')
            ->toMediaCollection('attachments');

        return response()->json([
            'url' => $media->getUrl(),
            'name' => $media->file_name,
            'size' => $media->size,
        ]);
    }

    private function authorizeNoteAccess(Note $note): void
    {
        $user = Auth::user();

        if ($note->isPersonal()) {
            abort_unless($note->user_id === $user->id, 403);
        } else {
            abort_unless($note->team_id === $user->current_team_id, 403);
        }
    }
}
