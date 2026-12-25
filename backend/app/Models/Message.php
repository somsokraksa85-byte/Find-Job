<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class Message extends Model
{
    use HasFactory;

    protected $fillable = [
        'sender_id',
        'receiver_id',
        'application_id',
        'message',
        'read_at',
        'reply_to_id',
        'file_path',
        'file_name',
        'file_size',
        'file_width',
        'file_height',
        'reactions',
        'edited_at',
    ];

    // The place on the disk is nobody's business: people get `file` with a link that ends
    protected $hidden = ['file_path', 'file_name', 'file_size', 'file_width', 'file_height'];

    protected $appends = ['file'];

    protected $casts = [
        'read_at' => 'datetime',
        'edited_at' => 'datetime',
        'reactions' => 'array',
    ];

    protected static function booted(): void
    {
        static::deleted(fn (Message $message) => $message->file_path && Storage::delete($message->file_path));
    }

    /** The photo or file of this message. The link stays the same for a day, so the browser can keep the photo. */
    public function getFileAttribute(): ?array
    {
        if (!$this->file_path) {
            return null;
        }

        return [
            'url' => url(URL::temporarySignedRoute('messages.file', now()->addDay()->endOfDay(), ['id' => $this->id], false)),
            'name' => $this->file_name,
            'size' => $this->file_size,
            'image' => $this->file_width !== null,
            'width' => $this->file_width,
            'height' => $this->file_height,
        ];
    }

    /** Every message between two people */
    public function scopeBetween($query, int $one, int $other)
    {
        return $query->where(fn ($pair) => $pair
            ->where(fn ($q) => $q->where('sender_id', $one)->where('receiver_id', $other))
            ->orWhere(fn ($q) => $q->where('sender_id', $other)->where('receiver_id', $one)));
    }

    public function replyTo()
    {
        return $this->belongsTo(Message::class, 'reply_to_id');
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function receiver()
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    public function application()
    {
        return $this->belongsTo(Application::class);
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
