<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Job extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'category_id',
        'job_type_id',
        'title',
        'image',
        'slug',
        'description',
        'requirements',
        'responsibilities',
        'salary_min',
        'salary_max',
        'salary_type',
        'location',
        'experience_level',
        'education',
        'deadline',
        'vacancies',
        'status',
        'is_featured',
    ];

    /**
     * The accessors to append to the model's array form.
     */
    protected $appends = ['image_url'];

    protected $hidden = ['views', 'announced_at'];

    /** Today's date in Cambodia. A job stays open until the end of its last day there. */
    public static function today(int $addDays = 0): string
    {
        return now('Asia/Phnom_Penh')->addDays($addDays)->toDateString();
    }

    /** Turns off published jobs whose last day has passed. Called before a list of jobs is shown. */
    public static function closeExpired(): void
    {
        static::where('status', 'published')->whereDate('deadline', '<', self::today())->update(['status' => 'expired']);
    }

    /**
     * Boot method to auto-generate slug
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($job) {
            if (empty($job->slug)) {
                $job->slug = Str::slug($job->title) . '-' . Str::random(6);
            }
        });

        // Runs for new jobs and for drafts that go online later, from companies and from admins
        static::saved(fn ($job) => $job->announce());
    }

    /** Tells the followers of the company about this job, one time, as soon as visitors can see it */
    public function announce(): void
    {
        $first = $this->status === 'published'
            && static::published()->whereKey($this->id)->whereNull('announced_at')->toBase()->update(['announced_at' => now()]);
        if (!$first) {
            return;
        }

        $company = $this->company;
        $news = [
            'title' => 'ការងារថ្មីពី ' . Str::limit($company->name, 150),
            'message' => implode(' · ', array_filter([$this->title, $this->location])),
            'type' => 'job',
            'link' => "/jobs/{$this->id}",
            'created_at' => now(),
            'updated_at' => now(),
        ];
        $company->followers()->where('users.status', 'active')->select('users.id')->pluck('users.id')->chunk(500)
            ->each(fn ($ids) => Notification::insert($ids->map(fn ($id) => ['user_id' => $id] + $news)->values()->all()));
    }

    /**
     * Get the company that posted this job
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    /**
     * Get the category of this job
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the job type of this job
     */
    public function jobType()
    {
        return $this->belongsTo(JobType::class);
    }

    /**
     * Get all skills required for this job
     */
    public function skills()
    {
        return $this->belongsToMany(Skill::class, 'job_skill')
            ->withTimestamps();
    }

    /**
     * Get all applications for this job
     */
    public function applications()
    {
        return $this->hasMany(Application::class);
    }

    /**
     * Get all users who saved this job
     */
    public function savedBy()
    {
        return $this->belongsToMany(User::class, 'saved_jobs')
            ->withTimestamps();
    }

    /**
     * Get all reports for this job
     */
    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    /**
     * ✅ Get applications count (accessor)
     */
    public function getApplicationsCountAttribute()
    {
        return $this->applications()->count();
    }

    /** Jobs of companies that visitors can see. Turning a company off hides its jobs, turning it on brings them back. */
    public function scopeOfShownCompany($query)
    {
        return $query->whereHas('company', fn ($company) => $company->shown());
    }

    /** Jobs that everyone can see and apply for */
    public function scopePublished($query)
    {
        return $query->ofShownCompany()
            ->where('jobs.status', 'published')
            ->whereDate('deadline', '>=', self::today());
    }

    /**
     * Scope for featured jobs
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Get the full URL for the job image/poster
     */
    public function getImageUrlAttribute()
    {
        if (!$this->image) {
            return null;
        }

        if (str_starts_with($this->image, 'http')) {
            return $this->image;
        }

        return \App\Support\CloudinaryPictures::url($this->image);
    }
}
