<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Education extends Model
{
    use HasFactory;

    // ✅ Explicitly specify the table name (plural)
    protected $table = 'educations';

    protected $fillable = [
        'user_id',
        'school',
        'institution',
        'degree',
        'field_of_study',
        'start_date',
        'end_date',
        'description',
    ];

    protected $appends = [
        'institution',
    ];

    public function getInstitutionAttribute()
    {
        return $this->attributes['school'] ?? null;
    }

    public function setInstitutionAttribute($value)
    {
        $this->attributes['school'] = $value;
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
