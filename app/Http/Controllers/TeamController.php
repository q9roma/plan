<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use App\Models\Team;
use App\Models\TeamInvite;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TeamController extends Controller
{
    public function create()
    {
        return Inertia::render('Teams/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $team = Team::create($validated);
        $team->members()->attach(Auth::id(), ['role' => 'admin']);

        Auth::user()->update(['current_team_id' => $team->id]);

        return redirect()->route('dashboard');
    }

    public function settings()
    {
        $user = Auth::user();
        $team = $user->currentTeam;

        if (!$team) abort(404);

        $members = $team->members()
            ->select('users.id', 'users.name', 'users.email')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'email' => $m->email,
                'role' => $m->pivot->role,
            ]);

        $invites = $team->invites()
            ->whereNull('email')
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'token' => $i->token,
                'role' => $i->role,
                'url' => route('invite.accept', $i->token),
                'expires_at' => $i->expires_at?->format('d.m.Y H:i'),
            ]);

        return Inertia::render('Teams/Settings', [
            'team' => ['id' => $team->id, 'name' => $team->name],
            'members' => $members,
            'invites' => $invites,
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        Auth::user()->currentTeam->update($validated);

        return back()->with('flash', ['success' => 'Название обновлено.']);
    }

    public function switch(Request $request, Team $team)
    {
        $user = Auth::user();

        if (!$user->teams()->where('teams.id', $team->id)->exists()) {
            abort(403);
        }

        $user->update(['current_team_id' => $team->id]);

        return redirect()->route('dashboard');
    }

    public function inviteByEmail(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'role' => ['required', 'in:admin,employee'],
        ]);

        $user = Auth::user();
        $team = $user->currentTeam;

        $target = User::where('email', $validated['email'])->first();

        if (!$target) {
            return back()->withErrors(['email' => 'Пользователь с таким email не найден.']);
        }

        if ($team->members()->where('users.id', $target->id)->exists()) {
            return back()->withErrors(['email' => 'Этот пользователь уже в команде.']);
        }

        $team->members()->attach($target->id, ['role' => $validated['role']]);

        AppNotification::create([
            'team_id' => $team->id,
            'user_id' => $target->id,
            'title' => "Вас добавили в команду «{$team->name}»",
            'body' => "Роль: " . ($validated['role'] === 'admin' ? 'администратор' : 'сотрудник'),
            'type' => 'info',
        ]);

        if (!$target->current_team_id) {
            $target->update(['current_team_id' => $team->id]);
        }

        return back()->with('flash', ['success' => "{$target->name} добавлен в команду."]);
    }

    public function createInviteLink(Request $request)
    {
        $validated = $request->validate([
            'role' => ['required', 'in:admin,employee'],
        ]);

        $team = Auth::user()->currentTeam;

        $invite = TeamInvite::create([
            'team_id' => $team->id,
            'token' => TeamInvite::generateToken(),
            'role' => $validated['role'],
            'expires_at' => now()->addDays(7),
        ]);

        return back()->with('flash', [
            'success' => 'Ссылка создана.',
            'inviteUrl' => route('invite.accept', $invite->token),
        ]);
    }

    public function acceptInvite(string $token)
    {
        $invite = TeamInvite::where('token', $token)->firstOrFail();

        if ($invite->isExpired()) {
            abort(410, 'Срок действия ссылки истёк.');
        }

        $user = Auth::user();

        if (!$user) {
            session(['pending_invite' => $token]);
            return redirect()->route('register');
        }

        $team = $invite->team;

        if (!$team->members()->where('users.id', $user->id)->exists()) {
            $team->members()->attach($user->id, ['role' => $invite->role]);

            if (!$user->current_team_id) {
                $user->update(['current_team_id' => $team->id]);
            }
        }

        if ($invite->email) {
            $invite->delete();
        }

        return redirect()->route('dashboard')->with('flash', [
            'success' => "Вы присоединились к команде «{$team->name}».",
        ]);
    }

    public function removeMember(Request $request, User $user)
    {
        $team = Auth::user()->currentTeam;

        if ($user->id === Auth::id()) {
            return back()->withErrors(['user' => 'Нельзя удалить себя из команды.']);
        }

        $team->members()->detach($user->id);

        if ($user->current_team_id === $team->id) {
            $nextTeam = $user->teams()->first();
            $user->update(['current_team_id' => $nextTeam?->id]);
        }

        return back()->with('flash', ['success' => "{$user->name} удалён из команды."]);
    }

    public function updateMemberRole(Request $request, User $user)
    {
        $validated = $request->validate([
            'role' => ['required', 'in:admin,employee'],
        ]);

        $team = Auth::user()->currentTeam;
        $team->members()->updateExistingPivot($user->id, ['role' => $validated['role']]);

        return back()->with('flash', ['success' => 'Роль обновлена.']);
    }

    public function deleteInvite(TeamInvite $invite)
    {
        $team = Auth::user()->currentTeam;

        if ($invite->team_id !== $team->id) {
            abort(403);
        }

        $invite->delete();

        return back();
    }
}
