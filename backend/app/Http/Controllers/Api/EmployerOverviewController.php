<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Job;
use App\Models\Message;
use App\Models\Review;
use App\Support\DailyCounts;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Everything on an employer's overview page, in one answer. Only their own company. */
class EmployerOverviewController extends Controller
{
    /** What a company page needs to look complete */
    private const PROFILE = ['logo', 'cover_image', 'description', 'industry', 'company_size', 'email', 'phone', 'city', 'website'];

    public function __invoke(Request $request)
    {
        $days = (int) ($request->validate(['days' => 'sometimes|in:7,30,90'])['days'] ?? 30);
        $user = $request->user();
        $company = $user->company;
        // 0 matches nothing, for someone who has no company yet
        $id = $company?->id ?? 0;

        Job::closeExpired();

        $jobs = fn () => Job::where('company_id', $id);
        $applications = fn () => Application::whereHas('job', fn ($job) => $job->where('company_id', $id));
        $reviews = fn () => Review::where('company_id', $id)->where('status', '!=', 'rejected');
        $open = fn () => $jobs()->where('status', 'published');

        return response()->json([
            'success' => true,
            'data' => [
                'days' => $days,
                ...DailyCounts::of([
                    'applications' => [$applications, 'applied_at'],
                    'jobs' => [$jobs, 'created_at'],
                    'followers' => [fn () => DB::table('company_followers')->where('company_id', $id), 'created_at'],
                    'reviews' => [$reviews, 'created_at'],
                ], $days),
                'open_jobs' => $open()->count(),
                'todo' => [
                    'applications' => $applications()->where('status', 'pending')->count(),
                    'messages' => Message::where('receiver_id', $user->id)->whereNull('read_at')->count(),
                    'expiring_jobs' => $open()->whereDate('deadline', '<=', Job::today(7))->count(),
                    'drafts' => $jobs()->where('status', 'draft')->count(),
                ],
                'application_statuses' => (object) $applications()->selectRaw('status, count(*) as total')
                    ->groupBy('status')->pluck('total', 'status')->all(),
                'applicants' => $applications()->with(['user:id,name,avatar', 'job:id,title'])
                    ->latest('applied_at')->latest('id')->limit(6)->get(['id', 'job_id', 'user_id', 'status', 'applied_at']),
                'top_jobs' => $open()->withCount('applications')
                    ->orderByDesc('applications_count')->orderBy('deadline')->limit(6)
                    ->get(['id', 'title', 'deadline', 'status']),
                'company' => $company ? [
                    ...$company->only(['id', 'name', 'industry', 'status', 'logo_url']),
                    'missing' => array_values(array_filter(self::PROFILE, fn ($field) => blank($company->$field))),
                    'fields' => count(self::PROFILE),
                ] : null,
                'rating' => round((float) $reviews()->avg('rating'), 1),
                'reviews' => $reviews()->with('user:id,name,avatar')->latest()->latest('id')->limit(3)
                    ->get(['id', 'user_id', 'rating', 'title', 'comment', 'created_at']),
            ],
        ]);
    }
}
