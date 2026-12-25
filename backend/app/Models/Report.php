<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'job_id',
        'company_id',
        'reason',
        'description',
        'status',
    ];

    protected $appends = [
        'reportable_type',
        'details',
    ];

    public function getReportableTypeAttribute()
    {
        if ($this->job_id) {
            return 'job';
        }
        if ($this->company_id) {
            return 'company';
        }
        return 'general';
    }

    public function getDetailsAttribute()
    {
        return $this->description;
    }

    /**
     * Get the user who reported
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the reported job
     */
    public function job()
    {
        return $this->belongsTo(Job::class);
    }

    /**
     * Get the reported company
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}
