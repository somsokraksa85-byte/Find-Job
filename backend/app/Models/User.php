<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'avatar',
        'role',
        'status',
        'email_verified_at',
        'muted_notifications',
        'headline',
        'about',
        'pinned_chats',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'muted_notifications',
        'pinned_chats',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'muted_notifications' => 'array',
        'pinned_chats' => 'array',
    ];

    /** The database removes the rows of a deleted person, but not the files */
    protected static function booted(): void
    {
        static::deleting(function (User $user) {
            Storage::disk('public')->delete($user->resumes()->whereNotNull('file')->pluck('file')->all());
            Storage::delete($user->sentMessages()->whereNotNull('file_path')->pluck('file_path')
                ->merge($user->receivedMessages()->whereNotNull('file_path')->pluck('file_path'))->all());
        });
    }

    // ========== Relationships ==========

    public function company()
    {
        return $this->hasOne(Company::class);
    }

    public function companies()
    {
        return $this->hasMany(Company::class);
    }

    public function resumes()
    {
        return $this->hasMany(Resume::class);
    }

    public function educations()
    {
        return $this->hasMany(Education::class);
    }

    public function experiences()
    {
        return $this->hasMany(Experience::class);
    }

    public function skills()
    {
        return $this->belongsToMany(Skill::class, 'user_skills')
            ->withPivot('level')
            ->withTimestamps();
    }

    public function savedJobs()
    {
        return $this->belongsToMany(Job::class, 'saved_jobs')
            ->withTimestamps();
    }

    public function jobAlerts()
    {
        return $this->hasMany(JobAlert::class);
    }

    public function applications()
    {
        return $this->hasMany(Application::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function sentMessages()
    {
        return $this->hasMany(Message::class, 'sender_id');
    }

    public function receivedMessages()
    {
        return $this->hasMany(Message::class, 'receiver_id');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function followedCompanies()
    {
        return $this->belongsToMany(Company::class, 'company_followers')
            ->withTimestamps();
    }

    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    // Helper methods
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isEmployer(): bool
    {
        return $this->role === 'employer';
    }

    public function isSeeker(): bool
    {
        return $this->role === 'seeker';
    }
}
