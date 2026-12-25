<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    /**
     * Get all contact messages (Admin only)
     */
    public function index(Request $request)
    {
        $perPage = $request->per_page ?? 10;
        $contacts = Contact::orderBy('created_at', 'desc')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $contacts
        ]);
    }

    /**
     * Get a single contact message (Admin only)
     */
    public function show($id)
    {
        $contact = Contact::find($id);

        if (!$contact) {
            return response()->json([
                'success' => false,
                'message' => 'Contact message not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $contact
        ]);
    }

    /**
     * Submit contact form (Public)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $contact = Contact::create([
            'name' => $request->name,
            'email' => $request->email,
            'subject' => $request->subject,
            'message' => $request->message,
            'status' => 'unread',
        ]);

        // Notify admin
        Notification::toAdmins('សារទំនាក់ទំនងថ្មី', "{$request->name}៖ {$request->subject}", 'contact');

        return response()->json([
            'success' => true,
            'message' => 'Your message has been sent successfully',
            'data' => $contact
        ], 201);
    }

    /**
     * Mark contact as read (Admin only)
     */
    public function markAsRead($id)
    {
        $contact = Contact::find($id);

        if (!$contact) {
            return response()->json([
                'success' => false,
                'message' => 'Contact message not found'
            ], 404);
        }

        if ($contact->status === 'unread') {
            $contact->status = 'read';
            $contact->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Message marked as read',
            'data' => $contact
        ]);
    }

    /**
     * Reply to contact (Admin only) - marks as replied
     */
    public function reply(Request $request, $id)
    {
        $contact = Contact::find($id);

        if (!$contact) {
            return response()->json([
                'success' => false,
                'message' => 'Contact message not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'reply' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $contact->status = 'replied';
        $contact->save();

        // Here you would send an email reply
        // Mail::to($contact->email)->send(new ContactReply($request->reply));

        return response()->json([
            'success' => true,
            'message' => 'Reply sent successfully',
            'data' => $contact
        ]);
    }

    /**
     * Archive contact (Admin only)
     */
    public function archive($id)
    {
        $contact = Contact::find($id);

        if (!$contact) {
            return response()->json([
                'success' => false,
                'message' => 'Contact message not found'
            ], 404);
        }

        $contact->status = 'archived';
        $contact->save();

        return response()->json([
            'success' => true,
            'message' => 'Message archived successfully',
            'data' => $contact
        ]);
    }

    /**
     * Delete contact (Admin only)
     */
    public function destroy($id)
    {
        $contact = Contact::find($id);

        if (!$contact) {
            return response()->json([
                'success' => false,
                'message' => 'Contact message not found'
            ], 404);
        }

        $contact->delete();

        return response()->json([
            'success' => true,
            'message' => 'Contact message deleted successfully'
        ]);
    }

    /**
     * Get contact statistics (Admin only)
     */
    public function stats()
    {
        $stats = [
            'total' => Contact::count(),
            'unread' => Contact::where('status', 'unread')->count(),
            'read' => Contact::where('status', 'read')->count(),
            'replied' => Contact::where('status', 'replied')->count(),
            'archived' => Contact::where('status', 'archived')->count(),
            'today' => Contact::whereDate('created_at', today())->count(),
            'this_week' => Contact::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

}
