<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_id',
        'user_id',
        'resume_id',
        'cover_letter',
        'status',
        'applied_at',
        'employer_note',
        'starred',
    ];

    // Private to the company. Its own pages ask for them.
    protected $hidden = ['employer_note', 'starred'];

    protected $casts = [
        'applied_at' => 'datetime',
        'starred' => 'boolean',
    ];

    /**
     * Get the job being applied for
     */
    public function job()
    {
        return $this->belongsTo(Job::class);
    }

    /**
     * Get the user (seeker) who applied
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the resume used for this application
     */
    public function resume()
    {
        return $this->belongsTo(Resume::class);
    }

    /**
     * Get all interviews for this application
     */
    public function interviews()
    {
        return $this->hasMany(Interview::class);
    }

    /**
     * Get all messages for this application
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
