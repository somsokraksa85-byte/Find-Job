<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'company_id',
        'rating',
        'title',
        'comment',
        'status',
        'reply',
        'replied_at',
        'reported_at',
    ];

    // Only the company itself sees that it reported a review
    protected $hidden = ['reported_at'];

    protected $casts = [
        'replied_at' => 'datetime',
        'reported_at' => 'datetime',
    ];

    /**
     * Get the user who wrote the review
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the company being reviewed
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    /**
     * Scope for approved reviews
     */
    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    /**
     * The reviews that visitors can see
     */
    public function scopeShown($query)
    {
        return $query->where('reviews.status', '!=', 'rejected');
    }
}
