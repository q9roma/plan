<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Tag extends Model
{
    protected $fillable = [
        'user_id',
        'team_id',
        'name',
        'color',
    ];

    public function notes(): BelongsToMany
    {
        return $this->belongsToMany(Note::class);
    }

    public function scopePersonal($query, int $userId)
    {
        return $query->where('user_id', $userId)->whereNull('team_id');
    }

    public function scopeForTeam($query, int $teamId)
    {
        return $query->where('team_id', $teamId)->whereNull('user_id');
    }
}
