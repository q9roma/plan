<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use App\Models\Holiday;
use App\Models\User;
use App\Models\Vacation;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class VacationController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $teamId = $user->current_team_id;

        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);

        $start = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $end = $start->copy()->addMonth()->endOfMonth();

        $vacations = Vacation::with(['user' => fn ($q) => $q->select('id', 'name')->with('media')])
            ->where('team_id', $teamId)
            ->where('start_date', '<=', $end->toDateString())
            ->where('end_date', '>=', $start->toDateString())
            ->get();

        $users = $user->currentTeam->members()
            ->select('users.id', 'users.name')
            ->with('media')
            ->orderBy('users.name')
            ->get();

        $holidays = Holiday::where('team_id', $teamId)
            ->where('date', '>=', $start->toDateString())
            ->where('date', '<=', $end->toDateString())
            ->get()
            ->map(fn (Holiday $h) => [
                'date' => $h->date->format('Y-m-d'),
                'name' => $h->name,
                'type' => $h->type,
            ]);

        return Inertia::render('Vacations/Index', [
            'vacations' => $vacations,
            'users' => $users,
            'holidays' => $holidays,
            'month' => $month,
            'year' => $year,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', 'in:vacation,dayoff,sick'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $user = Auth::user();
        $teamId = $user->current_team_id;

        $vacation = Vacation::create([
            ...$validated,
            'team_id' => $teamId,
            'user_id' => $user->id,
        ]);

        $this->notifyAdmins($user, $vacation);

        $warning = $this->overlapWarning($teamId, $validated['start_date'], $validated['end_date']);

        return back()->with('flash', $warning ? ['warning' => $warning] : null);
    }

    public function update(Request $request, Vacation $vacation)
    {
        $user = Auth::user();

        if ($vacation->team_id !== $user->current_team_id) abort(403);
        if ($vacation->user_id !== $user->id && !$user->isTeamAdmin()) abort(403);

        $validated = $request->validate([
            'type' => ['required', 'in:vacation,dayoff,sick'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $vacation->update($validated);

        $warning = $this->overlapWarning($user->current_team_id, $validated['start_date'], $validated['end_date'], $vacation->id);

        return back()->with('flash', $warning ? ['warning' => $warning] : null);
    }

    public function destroy(Vacation $vacation)
    {
        $user = Auth::user();

        if ($vacation->team_id !== $user->current_team_id) abort(403);
        if ($vacation->user_id !== $user->id && !$user->isTeamAdmin()) abort(403);

        $vacation->delete();

        return back();
    }

    public function export(Request $request)
    {
        $teamId = Auth::user()->current_team_id;

        $vacations = Vacation::with('user:id,name')
            ->where('team_id', $teamId)
            ->orderBy('start_date')
            ->get();

        $typeLabels = [
            'vacation' => 'Отпуск',
            'dayoff' => 'Дейофф',
            'sick' => 'Болею',
        ];

        $lines = [];
        $lines[] = implode(';', ['Сотрудник', 'Тип', 'Начало', 'Конец', 'Примечание']);

        foreach ($vacations as $v) {
            $lines[] = implode(';', [
                $v->user?->name ?? '',
                $typeLabels[$v->type] ?? $v->type,
                $v->start_date->format('d.m.Y'),
                $v->end_date->format('d.m.Y'),
                str_replace(';', ',', $v->note ?? ''),
            ]);
        }

        $csv = "\xEF\xBB\xBF" . implode("\r\n", $lines);

        return Response::make($csv, 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="vacations.csv"',
        ]);
    }

    private function notifyAdmins(User $actor, Vacation $vacation): void
    {
        $typeLabels = [
            'vacation' => 'отпуск',
            'dayoff' => 'дейофф',
            'sick' => 'больничный',
        ];
        $typeLabel = $typeLabels[$vacation->type] ?? $vacation->type;
        $startDate = $vacation->start_date->format('d.m.Y');
        $endDate = $vacation->end_date->format('d.m.Y');

        $team = $actor->currentTeam;
        $admins = $team->members()
            ->wherePivot('role', 'admin')
            ->where('users.id', '!=', $actor->id)
            ->pluck('users.id');

        foreach ($admins as $adminId) {
            AppNotification::create([
                'team_id' => $team->id,
                'user_id' => $adminId,
                'title' => "{$actor->name} — {$typeLabel}",
                'body' => "{$startDate} — {$endDate}",
                'type' => 'info',
            ]);
        }
    }

    private function overlapWarning(int $teamId, string $start, string $end, ?int $excludeId = null): ?string
    {
        $query = Vacation::where('team_id', $teamId)
            ->where('start_date', '<=', $end)
            ->where('end_date', '>=', $start);

        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        $overlapping = $query->distinct('user_id')->count('user_id');
        $total = \App\Models\Team::find($teamId)?->members()->count() ?? 1;
        $threshold = max(1, (int) ceil($total * 0.3));

        if ($overlapping >= $threshold) {
            return "В этот период уже {$overlapping} из {$total} сотрудников отсутствуют.";
        }

        return null;
    }
}
