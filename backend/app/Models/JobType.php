<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobType extends Model
{
    use HasFactory;

    protected $fillable = ['name'];

    /**
     * Get all jobs with this job type
     */
    public function jobs()
    {
        return $this->hasMany(Job::class);
    }

    /**
     * Get all job alerts for this job type
     */
    public function jobAlerts()
    {
        return $this->hasMany(JobAlert::class);
    }
}
