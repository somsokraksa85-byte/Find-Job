<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;

class Resume extends Model
{
    use HasFactory;

    // ✅ Explicitly specify the table name (plural)
    protected $table = 'resumes';

    protected $fillable = [
        'user_id',
        'title',
        'file',
        'summary',
        'phone',
        'email',
        'address',
        'is_default',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];

    protected $appends = ['file_url'];

    public function getFileUrlAttribute()
    {
        return $this->file
            ? url(URL::temporarySignedRoute('resumes.file', now()->addDay()->endOfDay(), ['id' => $this->id], false))
            : null;
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function applications()
    {
        return $this->hasMany(Application::class);
    }
}
