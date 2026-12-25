<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompanyFollower extends Model
{
    use HasFactory;

    protected $table = 'company_followers';

    protected $fillable = ['user_id', 'company_id'];

    /**
     * Get the user following
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the company being followed
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}
