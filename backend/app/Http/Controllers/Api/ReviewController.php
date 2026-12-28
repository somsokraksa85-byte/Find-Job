<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Company;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    /**
     * Get all reviews
     */
    public function index()
    {
        $reviews = Review::with(['user:id,name,avatar', 'company'])
            ->where('status', '!=', 'rejected')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $reviews
        ]);
    }

    /**
     * The 3 newest good reviews for the home page. Fewer than 3 looks empty, so then there are none.
     */
    public function featured()
    {
        $reviews = Review::shown()
            ->where('rating', '>=', 4)
            ->whereHas('company', fn ($company) => $company->shown())
            ->with(['user:id,name,avatar', 'company:id,name,logo'])
            ->latest()
            ->latest('id')
            ->take(3)
            ->get(['id', 'user_id', 'company_id', 'rating', 'title', 'comment', 'created_at']);
        $reviews->each(fn (Review $review) => $review->company->setAppends(['logo_url']));

        return response()->json([
            'success' => true,
            'data' => $reviews->count() === 3 ? $reviews : []
        ]);
    }

    /**
     * Get reviews by company
     */
    public function byCompany($companyId)
    {
        $company = Company::find($companyId);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $reviews = Review::with(['user:id,name,avatar'])
            ->where('company_id', $companyId)
            ->where('status', '!=', 'rejected')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        // Calculate average rating
        $averageRating = Review::where('company_id', $companyId)
            ->where('status', '!=', 'rejected')
            ->avg('rating') ?? 0;

        return response()->json([
            'success' => true,
            'data' => [
                'reviews' => $reviews,
                'average_rating' => round($averageRating, 1),
                'total_reviews' => $reviews->total()
            ]
        ]);
    }

    /**
     * Get a single review
     */
    public function show($id)
    {
        $review = Review::with(['user:id,name,avatar', 'company'])
            ->where('status', '!=', 'rejected')
            ->find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $review
        ]);
    }

    /**
     * Create a review (Seeker only)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if (!\App\Models\Setting::flag('allow_reviews', true)) {
            return response()->json([
                'success' => false,
                'message' => 'Reviews are closed at the moment'
            ], 403);
        }

        // Check if user is a seeker
        if ($user->role !== 'seeker') {
            return response()->json([
                'success' => false,
                'message' => 'Only job seekers can write reviews'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'company_id' => 'required|exists:companies,id',
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if user already reviewed this company
        $existing = Review::where('user_id', $user->id)
            ->where('company_id', $request->company_id)
            ->first();

        if ($existing) {
            $existing->update([
                'rating' => $request->rating,
                'title' => $request->title,
                'comment' => $request->comment,
                // A review hidden by an admin stays hidden
            ]);
            return response()->json([
                'success' => true,
                'message' => 'Review updated successfully',
                'data' => $existing
            ], 200);
        }

        // Only people who dealt with the company can judge it
        if (!$user->applications()->whereHas('job', fn ($job) => $job->where('company_id', $request->company_id))->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'អ្នកអាចវាយតម្លៃបាន បន្ទាប់ពីដាក់ពាក្យធ្វើការនៅក្រុមហ៊ុននេះ'
            ], 403);
        }

        $review = Review::create([
            'user_id' => $user->id,
            'company_id' => $request->company_id,
            'rating' => $request->rating,
            'title' => $request->title,
            'comment' => $request->comment,
            'status' => 'approved',
        ]);

        // Notify company owner
        $company = Company::find($request->company_id);
        if ($company) {
            $this->createNotification(
                $company->user_id,
                'ការវាយតម្លៃថ្មី',
                "{$user->name} បានវាយតម្លៃ «{$company->name}» {$request->rating} ផ្កាយ"
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Review submitted successfully',
            'data' => $review
        ], 201);
    }

    /**
     * Update a review (Seeker only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $review = Review::where('user_id', $user->id)->find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found or you don\'t have permission'
            ], 404);
        }

        if ($review->status === 'rejected') {
            return response()->json([
                'success' => false,
                'message' => 'This review cannot be updated'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'rating' => 'sometimes|required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'sometimes|required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $review->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Review updated successfully',
            'data' => $review
        ]);
    }

    /**
     * Delete a review (Seeker only)
     */
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $review = Review::where('user_id', $user->id)->find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found or you don\'t have permission'
            ], 404);
        }

        $review->delete();

        return response()->json([
            'success' => true,
            'message' => 'Review deleted successfully'
        ]);
    }

    /**
     * Approve a review (Admin only)
     */
    public function approve($id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }

        $review->status = 'approved';
        $review->save();

        return response()->json([
            'success' => true,
            'message' => 'Review approved successfully',
            'data' => $review
        ]);
    }

    /**
     * Reject a review (Admin only)
     */
    public function reject($id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }

        $review->status = 'rejected';
        $review->save();

        return response()->json([
            'success' => true,
            'message' => 'Review rejected successfully',
            'data' => $review
        ]);
    }

    /**
     * Helper method to create notification
     */
    private function createNotification($userId, $title, $message)
    {
        if (!$userId) return;
        try {
            Notification::create([
                'user_id' => $userId,
                'title' => $title,
                'message' => $message,
                'type' => 'review',
                'read_at' => null,
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Failed to create review notification: ' . $e->getMessage());
        }
    }
}
