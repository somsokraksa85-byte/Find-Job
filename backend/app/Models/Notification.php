<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'message',
        'type',
        'link',
        'read_at',
    ];

    protected $casts = [
        'read_at' => 'datetime',
    ];

    /** The kinds a person can switch off in their settings */
    public const OPTIONAL = ['application', 'message', 'interview', 'review'];

    protected static function booted(): void
    {
        // Returning false stops the save: nothing is sent to people who switched this kind off
        static::creating(function (Notification $notification) {
            $muted = in_array($notification->type, self::OPTIONAL)
                && in_array($notification->type, User::find($notification->user_id)?->muted_notifications ?? []);

            return $muted ? false : null;
        });
    }

    /** Sends the same notification to every active admin */
    public static function toAdmins(string $title, string $message, string $type): void
    {
        foreach (User::where('role', 'admin')->where('status', 'active')->pluck('id') as $id) {
            static::create(['user_id' => $id, 'title' => $title, 'message' => $message, 'type' => $type]);
        }
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function markAsRead()
    {
        $this->update(['read_at' => now()]);
    }

    public function isRead()
    {
        return $this->read_at !== null;
    }
}
