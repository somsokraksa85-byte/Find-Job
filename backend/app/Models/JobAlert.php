<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobAlert extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'keyword',
        'category_id',
        'location',
        'job_type_id',
        'salary_min',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Get the user who created the alert
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the category filter
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the job type filter
     */
    public function jobType()
    {
        return $this->belongsTo(JobType::class);
    }
}
