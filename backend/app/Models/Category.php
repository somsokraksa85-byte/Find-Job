<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'icon',
        'status',
    ];

    /**
     * Get all jobs in this category
     */
    public function jobs()
    {
        return $this->hasMany(Job::class);
    }

    /**
     * Get all job alerts for this category
     */
    public function jobAlerts()
    {
        return $this->hasMany(JobAlert::class);
    }
}
