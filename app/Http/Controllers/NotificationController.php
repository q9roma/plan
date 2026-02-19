<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        return AppNotification::where('user_id', $user->id)
            ->where('team_id', $user->current_team_id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get()
            ->map(fn (AppNotification $n) => [
                'id' => $n->id,
                'title' => $n->title,
                'body' => $n->body,
                'type' => $n->type,
                'read_at' => $n->read_at,
                'created_at' => $n->created_at->diffForHumans(),
            ]);
    }

    public function markRead(Request $request)
    {
        $user = Auth::user();

        AppNotification::where('user_id', $user->id)
            ->where('team_id', $user->current_team_id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['ok' => true]);
    }
}
