<?php

use App\Http\Controllers\BookmarkController;
use App\Http\Controllers\FolderController;
use App\Http\Controllers\HolidayController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\UploadController;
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

    Route::post('/profile/avatar', [UploadController::class, 'avatar'])->name('profile.avatar')->middleware('throttle:uploads');
    Route::delete('/profile/avatar', [UploadController::class, 'deleteAvatar'])->name('profile.avatar.delete');

    Route::post('/notes/{note}/images', [UploadController::class, 'noteImage'])->name('notes.upload.image')->middleware('throttle:uploads');
    Route::post('/notes/{note}/attachments', [UploadController::class, 'noteAttachment'])->name('notes.upload.attachment')->middleware('throttle:uploads');

    Route::post('/bookmark/meta', [BookmarkController::class, 'fetchMeta'])->name('bookmark.meta')->middleware('throttle:uploads');

    // Personal space (no team required)
    Route::get('/personal/notes', [NoteController::class, 'personalIndex'])->name('personal.notes');
    Route::post('/personal/notes', [NoteController::class, 'personalStore'])->name('personal.notes.store');
    Route::get('/personal/notes/{note}', [NoteController::class, 'personalShow'])->name('personal.notes.show');
    Route::patch('/personal/notes/{note}', [NoteController::class, 'personalUpdate'])->name('personal.notes.update');
    Route::delete('/personal/notes/{note}', [NoteController::class, 'personalDestroy'])->name('personal.notes.destroy');
    Route::post('/personal/notes/{note}/share', [NoteController::class, 'share'])->name('personal.notes.share');
    Route::delete('/personal/notes/{note}/share/{teamId}', [NoteController::class, 'unshare'])->name('personal.notes.unshare');
    Route::post('/personal/folders', [FolderController::class, 'storePersonal'])->name('personal.folders.store');
    Route::patch('/folders/{folder}', [FolderController::class, 'update'])->name('folders.update');
    Route::delete('/folders/{folder}', [FolderController::class, 'destroy'])->name('folders.destroy');

    Route::get('/notes/search', [NoteController::class, 'searchNotes'])->name('notes.search');
    Route::post('/personal/tags', [TagController::class, 'storePersonal'])->name('personal.tags.store');
    Route::patch('/tags/{tag}', [TagController::class, 'update'])->name('tags.update');
    Route::delete('/tags/{tag}', [TagController::class, 'destroy'])->name('tags.destroy');
    Route::post('/notes/{note}/tags', [TagController::class, 'syncToNote'])->name('notes.tags.sync');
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

    // Team stashes
    Route::get('/stashes', [NoteController::class, 'teamIndex'])->name('stashes.index');
    Route::post('/stashes', [NoteController::class, 'teamStore'])->name('stashes.store');
    Route::get('/stashes/{note}', [NoteController::class, 'teamShow'])->name('stashes.show');
    Route::patch('/stashes/{note}', [NoteController::class, 'teamUpdate'])->name('stashes.update');
    Route::delete('/stashes/{note}', [NoteController::class, 'teamDestroy'])->name('stashes.destroy');
    Route::post('/stashes/folders', [FolderController::class, 'storeTeam'])->name('stashes.folders.store');
    Route::post('/stashes/tags', [TagController::class, 'storeTeam'])->name('stashes.tags.store');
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
