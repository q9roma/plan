<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\TeamInvite;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        event(new Registered($user));

        Auth::login($user);

        $pendingToken = session()->pull('pending_invite');

        if ($pendingToken) {
            $invite = TeamInvite::where('token', $pendingToken)->first();

            if ($invite && !$invite->isExpired()) {
                $team = $invite->team;

                if (!$team->members()->where('users.id', $user->id)->exists()) {
                    $team->members()->attach($user->id, ['role' => $invite->role]);
                    $user->update(['current_team_id' => $team->id]);
                }

                if ($invite->email) {
                    $invite->delete();
                }

                return redirect(route('dashboard', absolute: false));
            }
        }

        return redirect(route('teams.create', absolute: false));
    }
}
