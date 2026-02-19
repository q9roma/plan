<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Folder extends Model
{
    protected $fillable = [
        'user_id',
        'team_id',
        'parent_id',
        'name',
        'sort_order',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Folder::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Folder::class, 'parent_id')->orderBy('sort_order')->orderBy('name');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(Note::class);
    }

    public function scopePersonal($query, int $userId)
    {
        return $query->where('user_id', $userId)->whereNull('team_id');
    }

    public function scopeForTeam($query, int $teamId)
    {
        return $query->where('team_id', $teamId)->whereNull('user_id');
    }

    public function scopeRoots($query)
    {
        return $query->whereNull('parent_id');
    }
}
