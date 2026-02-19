<?php

use App\Http\Controllers\HolidayController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\VacationController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
});

Route::get('/invite/{token}', [TeamController::class, 'acceptInvite'])->name('invite.accept');

Route::middleware(['auth'])->group(function () {
    Route::get('/teams/create', [TeamController::class, 'create'])->name('teams.create');
    Route::post('/teams', [TeamController::class, 'store'])->name('teams.store');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified', 'team'])->group(function () {
    Route::get('/dashboard', [VacationController::class, 'index'])->name('dashboard');

    Route::post('/vacations', [VacationController::class, 'store'])->name('vacations.store');
    Route::patch('/vacations/{vacation}', [VacationController::class, 'update'])->name('vacations.update');
    Route::delete('/vacations/{vacation}', [VacationController::class, 'destroy'])->name('vacations.destroy');
    Route::get('/vacations/export', [VacationController::class, 'export'])->name('vacations.export');

    Route::post('/teams/switch/{team}', [TeamController::class, 'switch'])->name('teams.switch');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/read', [NotificationController::class, 'markRead'])->name('notifications.read');
});

Route::middleware(['auth', 'team', 'admin'])->group(function () {
    Route::get('/team/settings', [TeamController::class, 'settings'])->name('teams.settings');
    Route::patch('/team', [TeamController::class, 'update'])->name('teams.update');
    Route::post('/team/invite', [TeamController::class, 'inviteByEmail'])->name('teams.invite');
    Route::post('/team/invite-link', [TeamController::class, 'createInviteLink'])->name('teams.invite-link');
    Route::delete('/team/invite/{invite}', [TeamController::class, 'deleteInvite'])->name('teams.invite.delete');
    Route::delete('/team/members/{user}', [TeamController::class, 'removeMember'])->name('teams.members.remove');
    Route::patch('/team/members/{user}', [TeamController::class, 'updateMemberRole'])->name('teams.members.role');

    Route::get('/holidays', [HolidayController::class, 'index'])->name('holidays.index');
    Route::post('/holidays', [HolidayController::class, 'store'])->name('holidays.store');
    Route::patch('/holidays/{holiday}', [HolidayController::class, 'update'])->name('holidays.update');
    Route::delete('/holidays/{holiday}', [HolidayController::class, 'destroy'])->name('holidays.destroy');
});

require __DIR__.'/auth.php';
