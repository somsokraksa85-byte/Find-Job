<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Report;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * Everything the dashboard bar shows. The page asks for it every few seconds,
     * so it stays one small request.
     */
    public function live(Request $request)
    {
        $user = $request->user();
        $counts = ['messages' => Message::where('receiver_id', $user->id)->whereNull('read_at')->count()];

        if ($user->role === 'admin') {
            $counts['companies'] = Company::where('status', 'pending')->count();
            $counts['reports'] = Report::where('status', 'pending')->count();
            $counts['contacts'] = Contact::where('status', 'unread')->count();
        } elseif ($user->role === 'employer') {
            $counts['applications'] = Application::where('status', 'pending')
                ->whereHas('job', fn ($job) => $job->where('company_id', $user->company?->id))
                ->count();
        }

        return response()->json([
            'success' => true,
            'data' => [
                'unread' => $user->notifications()->whereNull('read_at')->count(),
                'notifications' => $user->notifications()->latest('id')->limit(20)->get(),
                'counts' => $counts,
            ]
        ]);
    }

    /**
     * Get all notifications for the authenticated user
     */
    public function index(Request $request)
    {
        $notifications = $request->user()
            ->notifications()
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $notifications
        ]);
    }

    /**
     * Get unread notifications count
     */
    public function unreadCount(Request $request)
    {
        $count = $request->user()
            ->notifications()
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'count' => $count
            ]
        ]);
    }

    /**
     * Get unread notifications
     */
    public function unread(Request $request)
    {
        $notifications = $request->user()
            ->notifications()
            ->whereNull('read_at')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $notifications
        ]);
    }

    /**
     * Mark a notification as read
     */
    public function markAsRead(Request $request, $id)
    {
        $notification = $request->user()->notifications()->find($id);

        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read'
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(Request $request)
    {
        $request->user()
            ->notifications()
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read'
        ]);
    }

    /**
     * Delete a notification
     */
    public function destroy(Request $request, $id)
    {
        $notification = $request->user()->notifications()->find($id);

        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted'
        ]);
    }

    /**
     * Delete all notifications
     */
    public function destroyAll(Request $request)
    {
        $request->user()->notifications()->delete();

        return response()->json([
            'success' => true,
            'message' => 'All notifications deleted'
        ]);
    }
}
