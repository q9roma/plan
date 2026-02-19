<?php

namespace App\Http\Middleware;

use App\Models\AppNotification;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'currentTeam' => fn () => $user?->currentTeam,
            'teamRole' => fn () => $user?->teamRole(),
            'teams' => fn () => $user?->teams()->select('teams.id', 'teams.name')->get() ?? [],
            'flash' => fn () => $request->session()->get('flash'),
            'unreadNotifications' => fn () => $user && $user->current_team_id
                ? AppNotification::where('user_id', $user->id)
                    ->where('team_id', $user->current_team_id)
                    ->whereNull('read_at')
                    ->count()
                : 0,
        ];
    }
}
