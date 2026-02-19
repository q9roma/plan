<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTeam
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        if (!$user->current_team_id) {
            $firstTeam = $user->teams()->first();

            if ($firstTeam) {
                $user->update(['current_team_id' => $firstTeam->id]);
            } else {
                if (!$request->routeIs('teams.create', 'teams.store', 'invite.accept')) {
                    return redirect()->route('teams.create');
                }
            }
        }

        return $next($request);
    }
}
