<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobSkill extends Model
{
    use HasFactory;

    protected $table = 'job_skill';

    protected $fillable = ['job_id', 'skill_id'];

    /**
     * Get the job
     */
    public function job()
    {
        return $this->belongsTo(Job::class);
    }

    /**
     * Get the skill
     */
    public function skill()
    {
        return $this->belongsTo(Skill::class);
    }
}
