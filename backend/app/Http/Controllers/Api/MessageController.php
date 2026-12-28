<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Message;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    private const REACTIONS = ['👍', '❤️', '😂', '🎉', '😮', '🙏'];
    private const FILES = 'jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,zip';
    private const EDIT_HOURS = 48;
    private const MAX_PINNED = 5;

    public function index(Request $request)
    {
        $user = $request->user();

        $messages = Message::with(['sender', 'receiver', 'application'])
            ->where('sender_id', $user->id)
            ->orWhere('receiver_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function byApplication(Request $request, $applicationId)
    {
        $user = $request->user();
        $application = Application::with(['job'])->find($applicationId);

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        // Check if user has access
        if ($user->role === 'seeker' && $application->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied'
            ], 403);
        }

        if ($user->role === 'employer') {
            $company = $user->company;
            if (!$company || $application->job->company_id !== $company->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }
        }

        $messages = Message::with(['sender', 'receiver'])
            ->where('application_id', $applicationId)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'receiver_id' => 'required|exists:users,id',
            'application_id' => 'nullable|exists:applications,id',
            'message' => 'required_without:file|nullable|string|max:5000',
            'file' => 'nullable|file|max:2048|mimes:' . self::FILES,
            'reply_to_id' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if sender and receiver are different
        if ($user->id == $request->receiver_id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot send a message to yourself'
            ], 400);
        }

        $receiver = User::with('company')->find($request->receiver_id);
        if (!$this->mayWrite($user, $receiver)) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot write to this person'
            ], 403);
        }

        // The application of somebody else has no place in this chat
        $application = $request->application_id ? Application::with('job.company')->find($request->application_id) : null;
        $pair = [$user->id, $receiver->id];
        if ($application && (!in_array($application->user_id, $pair) || !in_array($application->job->company?->user_id, $pair))) {
            return response()->json([
                'success' => false,
                'message' => 'This application is not about the two of you'
            ], 422);
        }

        if ($request->reply_to_id && !Message::between($user->id, $request->receiver_id)->whereKey($request->reply_to_id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'You can only reply to a message of this chat'
            ], 422);
        }

        $message = Message::create($this->fileFields($request) + [
            'reply_to_id' => $request->reply_to_id,
            'sender_id' => $user->id,
            'receiver_id' => $request->receiver_id,
            'application_id' => $request->application_id,
            'message' => $request->message ?? '',
        ]);
        Cache::forget(self::typingKey($user->id, $request->receiver_id));

        // Notify receiver
        Notification::create([
            'user_id' => $request->receiver_id,
            'title' => 'សារថ្មី',
            'message' => "{$user->name}៖ " . \Illuminate\Support\Str::limit($this->summary($message), 80),
            'type' => 'message',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Message sent successfully',
            'data' => $message->load('replyTo')
        ], 201);
    }

    public function conversation(Request $request, $userId)
    {
        $user = $request->user();

        $messages = Message::with('replyTo')->between($user->id, $userId)
            ->orderBy('created_at')->orderBy('id')
            ->get();

        // Mark messages as read
        Message::where('sender_id', $userId)
            ->where('receiver_id', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $partner = User::with('company')->find($userId, ['id', 'name', 'avatar', 'role']);
        $application = $partner ? $this->applicationBetween($user, $partner) : null;
        $known = $partner && $this->mayWrite($user, $partner);

        return response()->json([
            'success' => true,
            'data' => $messages,
            'partner' => $known ? $this->asPartner($partner, $user) : null,
            'application' => $application,
        ]);
    }

    /**
     * Seekers can write to any employer, and employers to the people who applied to them.
     * Everyone can answer in a chat that exists. Admins can write to all.
     */
    private function mayWrite(User $from, User $to): bool
    {
        return $from->role === 'admin'
            || ($from->role === 'seeker' && $to->role === 'employer')
            || ($from->role === 'employer' && $to->role === 'seeker' && $this->applicationBetween($from, $to))
            || Message::between($from->id, $to->id)->exists();
    }

    /** The newest application of one of them to the company of the other */
    private function applicationBetween(User $user, User $partner): ?Application
    {
        [$seeker, $employer] = $user->role === 'employer' ? [$partner, $user] : [$user, $partner];
        if (!$employer->company) {
            return null;
        }

        return Application::with('job:id,title')
            ->where('user_id', $seeker->id)
            ->whereHas('job', fn ($job) => $job->where('company_id', $employer->company->id))
            ->latest('applied_at')->latest('id')
            ->first(['id', 'job_id', 'status']);
    }

    /** Seekers know the employer by company, not by personal name */
    private function asPartner(User $partner, User $viewer): User
    {
        $company = $partner->role === 'employer' ? $partner->company : null;
        $partner->company_id = $company?->status === 'approved' ? $company->id : null;
        $partner->company_name = $company?->name;
        $partner->company_logo = $company?->logo_url;
        // Every request of a signed-in person moves this forward
        $seen = $partner->tokens()->max('last_used_at');
        $partner->last_seen_at = $seen ? Carbon::parse($seen) : null;
        $partner->online = $seen && Carbon::parse($seen)->gt(now()->subMinute());
        $partner->typing = Cache::has(self::typingKey($partner->id, $viewer->id));

        return $partner->unsetRelation('company');
    }

    public function chatUsers(Request $request)
    {
        $user = $request->user();

        $sentUserIds = Message::where('sender_id', $user->id)->pluck('receiver_id');
        $receivedUserIds = Message::where('receiver_id', $user->id)->pluck('sender_id');
        $userIds = $sentUserIds->merge($receivedUserIds)->unique();

        $users = User::with('company')
            ->whereIn('id', $userIds)
            ->select('id', 'name', 'avatar', 'role')
            ->get();

        foreach ($users as $chatUser) {
            $lastMessage = Message::between($user->id, $chatUser->id)->latest()->latest('id')->first();

            $chatUser->last_message = $lastMessage ? $this->summary($lastMessage) : null;
            $chatUser->last_message_mine = $lastMessage?->sender_id === $user->id;
            $chatUser->last_message_read = $lastMessage?->read_at !== null;
            $chatUser->pinned = in_array($chatUser->id, $user->pinned_chats ?? []);
            $chatUser->last_message_time = $lastMessage ? $lastMessage->created_at : null;
            $chatUser->unread_count = Message::where('sender_id', $chatUser->id)
                ->where('receiver_id', $user->id)
                ->whereNull('read_at')
                ->count();

            $this->asPartner($chatUser, $user);
        }

        $users = $users->sortByDesc(fn ($chatUser) => [$chatUser->pinned, $chatUser->last_message_time])->values();

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    public function unreadCount(Request $request)
    {
        $count = Message::where('receiver_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'data' => ['count' => $count]
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $message = Message::where('receiver_id', $request->user()->id)->find($id);

        if (!$message) {
            return response()->json([
                'success' => false,
                'message' => 'Message not found'
            ], 404);
        }

        $message->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Message marked as read'
        ]);
    }

    /** The writer corrects the text */
    public function update(Request $request, $id)
    {
        $message = Message::where('sender_id', $request->user()->id)->findOrFail($id);
        $values = $request->validate(['message' => ($message->file_path ? 'nullable' : 'required') . '|string|max:5000']);
        abort_if($message->created_at->lt(now()->subHours(self::EDIT_HOURS)), 422, 'This message is too old to change');
        $message->update(['message' => $values['message'] ?? '', 'edited_at' => now()]);

        return response()->json(['success' => true, 'data' => $message->load('replyTo')]);
    }

    /** One reaction for each person. The same one again, or none, takes it away. */
    public function react(Request $request, $id)
    {
        $me = $request->user()->id;
        $message = Message::where(fn ($query) => $query->where('sender_id', $me)->orWhere('receiver_id', $me))->findOrFail($id);
        $emoji = $request->validate(['emoji' => 'nullable|in:' . implode(',', self::REACTIONS)])['emoji'] ?? null;
        $reactions = $message->reactions ?? [];
        if (!$emoji || ($reactions[$me] ?? null) === $emoji) {
            unset($reactions[$me]);
        } else {
            $reactions[$me] = $emoji;
        }
        $message->update(['reactions' => $reactions ?: null]);

        return response()->json(['success' => true, 'data' => $message->load('replyTo')]);
    }

    /** "is typing": sent every few seconds, forgotten by itself */
    public function typing(Request $request)
    {
        $to = $request->validate(['receiver_id' => 'required|integer'])['receiver_id'];
        Cache::put(self::typingKey($request->user()->id, $to), true, 6);

        return response()->json(['success' => true]);
    }

    /** Keeps a chat on top of the list */
    public function pin(Request $request, $userId)
    {
        $user = $request->user();
        $pinned = $request->validate(['pinned' => 'required|boolean'])['pinned'];
        $ids = array_values(array_diff($user->pinned_chats ?? [], [(int) $userId]));
        if ($pinned) {
            abort_unless(Message::between($user->id, (int) $userId)->exists(), 404, 'Chat not found');
            abort_if(count($ids) >= self::MAX_PINNED, 422, 'You can pin ' . self::MAX_PINNED . ' chats');
            $ids[] = (int) $userId;
        }
        $user->update(['pinned_chats' => $ids]);

        return response()->json(['success' => true]);
    }

    /** Shows a photo, downloads anything else */
    public function file(Request $request, $id)
    {
        abort_unless($request->hasValidSignatureWhileIgnoring(['download'], false), 403);
        $message = Message::findOrFail($id);
        abort_unless($message->file_path && Storage::exists($message->file_path), 404);
        $headers = ['X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, max-age=86400'];

        return $message->file_width !== null && !$request->boolean('download')
            ? Storage::response($message->file_path, $message->file_name, $headers)
            : Storage::download($message->file_path, $message->file_name, $headers);
    }

    /** Stored outside the public folder: only the two people of the chat get a link */
    private function fileFields(Request $request): array
    {
        $file = $request->file('file');
        if (!$file) {
            return [];
        }
        $size = str_starts_with($file->getMimeType(), 'image/') ? getimagesize($file->getRealPath()) : false;

        return [
            'file_path' => $file->store('chat'),
            'file_name' => mb_substr($file->getClientOriginalName(), -200),
            'file_size' => $file->getSize(),
            'file_width' => $size[0] ?? null,
            'file_height' => $size[1] ?? null,
        ];
    }

    /** One line about a message, for the list and the notification */
    private function summary(Message $message): string
    {
        if (!$message->file_path) {
            return $message->message;
        }
        $label = $message->file_width !== null ? 'រូបភាព' : "ឯកសារ៖ {$message->file_name}";

        return $message->message === '' ? $label : "$label · {$message->message}";
    }

    private static function typingKey(int $from, int $to): string
    {
        return "typing.$from.$to";
    }

    public function destroy(Request $request, $id)
    {
        $message = Message::where('sender_id', $request->user()->id)->find($id);

        if (!$message) {
            return response()->json([
                'success' => false,
                'message' => 'Message not found'
            ], 404);
        }

        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message deleted'
        ]);
    }
}
