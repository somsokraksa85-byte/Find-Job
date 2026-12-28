<?php

namespace App\Models;

use App\Support\CloudinaryPictures;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/** A career tip. In `body` a line with "## " is a heading and a line with "- " is part of a list. */
class Article extends Model
{
    protected $fillable = ['title', 'summary', 'body', 'cover', 'status', 'published_at'];

    protected $hidden = ['cover'];

    protected $appends = ['cover_url'];

    protected $casts = ['published_at' => 'datetime'];

    protected static function booted(): void
    {
        // The date is from the first time that people could read it
        static::saving(function (Article $article) {
            if ($article->status === 'published') {
                $article->published_at ??= now();
            }
        });
        static::updated(fn (Article $article) => $article->wasChanged('cover') && self::removeCover($article->getOriginal('cover')));
        static::deleted(fn (Article $article) => self::removeCover($article->cover));
    }

    /** The first articles have covers that belong to the website itself: their path starts with / */
    private static function removeCover(?string $cover): void
    {
        if ($cover && !str_starts_with($cover, '/')) {
            Storage::disk('public')->delete($cover);
        }
    }

    public function getCoverUrlAttribute(): ?string
    {
        return !$this->cover || str_starts_with($this->cover, '/') ? $this->cover : CloudinaryPictures::url($this->cover);
    }

    /** The articles that visitors can read, newest first */
    public function scopeShown($query)
    {
        return $query->where('status', 'published')->latest('published_at')->latest('id');
    }
}
