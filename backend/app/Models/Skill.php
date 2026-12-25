<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    use HasFactory;

    protected $fillable = ['name'];

    /**
     * Get all jobs that require this skill
     */
    public function jobs()
    {
        return $this->belongsToMany(Job::class, 'job_skill')
            ->withTimestamps();
    }

    /**
     * Get all users who have this skill
     */
    public function users()
    {
        return $this->belongsToMany(User::class, 'user_skills')
            ->withPivot('level')
            ->withTimestamps();
    }
}
