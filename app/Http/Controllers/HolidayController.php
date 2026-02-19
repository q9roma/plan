<?php

namespace App\Http\Controllers;

use App\Models\Holiday;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class HolidayController extends Controller
{
    public function index()
    {
        $teamId = Auth::user()->current_team_id;

        $holidays = Holiday::where('team_id', $teamId)
            ->orderBy('date')
            ->get()
            ->map(fn (Holiday $h) => [
                'id' => $h->id,
                'date' => $h->date->format('Y-m-d'),
                'name' => $h->name,
                'type' => $h->type,
                'date_formatted' => $h->date->format('d.m.Y'),
            ]);

        return Inertia::render('Holidays/Index', [
            'holidays' => $holidays,
        ]);
    }

    public function store(Request $request)
    {
        $teamId = Auth::user()->current_team_id;

        $validated = $request->validate([
            'date' => ['required', 'date'],
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:holiday,short'],
        ]);

        Holiday::create([...$validated, 'team_id' => $teamId]);

        return back();
    }

    public function update(Request $request, Holiday $holiday)
    {
        if ($holiday->team_id !== Auth::user()->current_team_id) abort(403);

        $validated = $request->validate([
            'date' => ['required', 'date'],
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:holiday,short'],
        ]);

        $holiday->update($validated);

        return back();
    }

    public function destroy(Holiday $holiday)
    {
        if ($holiday->team_id !== Auth::user()->current_team_id) abort(403);

        $holiday->delete();

        return back();
    }
}
