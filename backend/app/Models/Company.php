<?php

namespace App\Models;

use App\Support\CloudinaryPictures;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'logo',
        'cover_image',
        'description',
        'industry',
        'company_size',
        'website',
        'email',
        'phone',
        'address',
        'city',
        'province',
        'country',
        'status',
    ];

    private const STATUS_NEWS = [
        'approved' => ['ក្រុមហ៊ុនត្រូវបានអនុម័ត', '«%s» ត្រូវបានអនុម័តហើយ។ ឥឡូវនេះអ្នកអាចប្រកាសការងារបាន'],
        'rejected' => ['ក្រុមហ៊ុនមិនត្រូវបានអនុម័ត', '«%s» មិនត្រូវបានអនុម័តទេ។ សូមពិនិត្យព័ត៌មានក្រុមហ៊ុន ឬទាក់ទងមកយើង'],
        'suspended' => ['ក្រុមហ៊ុនត្រូវបានផ្អាក', '«%s» និងការងាររបស់ក្រុមហ៊ុនត្រូវបានលាក់ជាបណ្តោះអាសន្ន។ សូមទាក់ទងមកយើង'],
    ];

    /** Tells the employer what an admin decided. Companies that an admin manages have nobody to tell. */
    protected static function booted(): void
    {
        static::updated(function (Company $company) {
            $news = self::STATUS_NEWS[$company->status] ?? null;
            if ($news && $company->wasChanged('status') && $company->user()->where('role', 'employer')->exists()) {
                Notification::create([
                    'user_id' => $company->user_id,
                    'title' => $news[0],
                    'message' => sprintf($news[1], $company->name),
                    'type' => 'company',
                    'link' => '/employer/company',
                ]);
            }
        });
    }

    /**
     * Attributes to append to JSON serialization
     */
    protected $appends = ['logo_url', 'cover_image_url', 'is_admin_created'];

    /**
     * Determine if this company was created by an admin (on behalf of a non-registered client)
     */
    public function getIsAdminCreatedAttribute()
    {
        // Not $this->user here: that would add the owner's email and phone to every public answer.
        // Lists load 'user:id,role' first, so they do not ask once per company.
        return $this->relationLoaded('user')
            ? $this->user?->role === 'admin'
            : $this->user()->where('role', 'admin')->exists();
    }

    /**
     * Get the full logo URL
     */
    public function getLogoUrlAttribute()
    {
        if (!$this->logo) {
            return null;
        }

        // Already a full URL
        if (str_starts_with($this->logo, 'http')) {
            return $this->logo;
        }

        return CloudinaryPictures::url($this->logo);
    }

    /**
     * Get the full cover image URL
     */
    public function getCoverImageUrlAttribute()
    {
        if (!$this->cover_image) {
            return null;
        }

        if (str_starts_with($this->cover_image, 'http')) {
            return $this->cover_image;
        }

        return CloudinaryPictures::url($this->cover_image);
    }

    /**
     * Get the user (employer) who owns the company
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get all jobs posted by this company
     */
    public function jobs()
    {
        return $this->hasMany(Job::class);
    }

    /**
     * Get all reviews for this company
     */
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Get all followers of this company
     */
    public function followers()
    {
        return $this->belongsToMany(User::class, 'company_followers')
            ->withTimestamps();
    }

    /**
     * Get all reports for this company
     */
    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    /**
     * Companies that visitors can see: approved, and the account of the owner is on
     */
    public function scopeShown($query)
    {
        return $query->where('companies.status', 'approved')
            ->whereHas('user', fn ($owner) => $owner->where('users.status', 'active'));
    }

    /**
     * Adds the number of open jobs, the average rating and the number of reviews
     */
    public function scopeWithStats($query)
    {
        return $query
            ->withCount(['jobs as open_jobs_count' => fn ($jobs) => $jobs->published(), 'reviews' => fn ($reviews) => $reviews->shown()])
            ->withAvg(['reviews as average_rating' => fn ($reviews) => $reviews->shown()], 'rating');
    }

    /**
     * Get average rating. A list that already counted it does not ask the database again.
     */
    public function getAverageRatingAttribute($value = null)
    {
        if (array_key_exists('average_rating', $this->attributes)) {
            return round((float) $value, 1);
        }

        return $this->reviews()->where('status', 'approved')->avg('rating') ?? 0;
    }

    /**
     * Get total reviews count
     */
    public function getTotalReviewsAttribute()
    {
        return $this->reviews()->where('status', 'approved')->count();
    }
}
