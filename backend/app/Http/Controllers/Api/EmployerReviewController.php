<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Notification;
use App\Models\Report;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Reviews of the signed-in employer's own company. Reviews hidden by an admin are left out. */
class EmployerReviewController extends Controller
{
    public function index(Request $request)
    {
        $company = $request->user()->company;
        $applied = Application::whereHas('job', fn ($job) => $job->where('company_id', $company?->id))
            ->distinct()->pluck('user_id')->flip();

        return response()->json([
            'success' => true,
            'data' => [
                'company' => $company?->only(['id', 'name', 'status', 'logo_url']),
                'reviews' => $this->reviews($request)->with('user:id,name,avatar')->latest()->latest('id')->get()
                    ->map(fn (Review $review) => [
                        ...$review->makeVisible('reported_at')->toArray(),
                        'applied' => $applied->has($review->user_id),
                    ]),
            ],
        ]);
    }

    /** Writes, changes or (when empty) removes the public answer */
    public function reply(Request $request, $id)
    {
        $reply = $request->validate(['reply' => 'nullable|string|max:1000'])['reply'] ?? null;
        $review = $this->reviews($request)->findOrFail($id);
        $first = $reply && !$review->reply;
        $review->update(['reply' => $reply, 'replied_at' => $reply ? now() : null]);

        // Told once, not again for every correction
        if ($first) {
            Notification::create([
                'user_id' => $review->user_id,
                'title' => 'ក្រុមហ៊ុនបានឆ្លើយតប',
                'message' => "{$request->user()->company->name} បានឆ្លើយតបការវាយតម្លៃរបស់អ្នក",
                'type' => 'review',
            ]);
        }

        return response()->json(['success' => true, 'data' => $review->only(['reply', 'replied_at'])]);
    }

    /** Asks an admin to check a review. Each review can be reported once. */
    public function report(Request $request, $id)
    {
        $data = $request->validate(['reason' => 'required|string|max:150', 'details' => 'nullable|string|max:1000']);
        $user = $request->user();
        $review = $this->reviews($request)->with('user:id,name')->findOrFail($id);
        if ($review->reported_at) {
            return response()->json(['success' => false, 'message' => 'You have already reported this'], 400);
        }

        DB::transaction(function () use ($data, $user, $review) {
            Report::create([
                'user_id' => $user->id,
                'company_id' => $review->company_id,
                'reason' => "ការវាយតម្លៃ៖ {$data['reason']}",
                'description' => trim(($data['details'] ?? '') . "\n\nមតិរបស់ {$review->user?->name} ({$review->rating} ផ្កាយ)៖ {$review->comment}"),
                'status' => 'pending',
            ]);
            $review->update(['reported_at' => now()]);
            Notification::toAdmins('របាយការណ៍ថ្មី', "{$user->company->name} បានរាយការណ៍ពីការវាយតម្លៃ៖ {$data['reason']}", 'report');
        });

        return response()->json(['success' => true, 'data' => ['reported_at' => $review->reported_at]]);
    }

    private function reviews(Request $request)
    {
        return Review::where('company_id', $request->user()->company?->id)->where('status', '!=', 'rejected');
    }
}
