<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Category;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Job;
use App\Models\Report;
use App\Models\User;
use App\Support\DailyCounts;
use Illuminate\Http\Request;

/** Everything on the admin overview page, in one answer */
class AdminOverviewController extends Controller
{
    public function __invoke(Request $request)
    {
        $days = (int) ($request->validate(['days' => 'sometimes|in:7,30,90'])['days'] ?? 30);

        Job::closeExpired();

        $open = fn ($query) => $query->published();

        return response()->json([
            'success' => true,
            'data' => [
                'days' => $days,
                ...DailyCounts::of([
                    'applications' => [fn () => Application::query(), 'applied_at'],
                    'users' => [fn () => User::query(), 'created_at'],
                    'jobs' => [fn () => Job::query(), 'created_at'],
                    'companies' => [fn () => Company::query(), 'created_at'],
                ], $days),
                'open_jobs' => Job::where($open)->count(),
                'todo' => [
                    'companies' => Company::where('status', 'pending')->count(),
                    'contacts' => Contact::where('status', 'unread')->count(),
                    'reports' => Report::where('status', 'pending')->count(),
                    'expiring_jobs' => Job::where($open)->whereDate('deadline', '<=', Job::today(7))->count(),
                ],
                'pending_companies' => Company::where('status', 'pending')->with('user:id,name,email,role')->oldest()->limit(5)->get(),
                'application_statuses' => (object) Application::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status')->all(),
                'categories' => Category::withCount(['jobs' => $open])
                    ->orderByDesc('jobs_count')->orderBy('name')->limit(6)->get(['id', 'name', 'slug']),
                'top_companies' => $this->topCompanies($open),
                'recent' => $this->recent(),
            ],
        ]);
    }

    /** Approved companies with the most applications, then the most open jobs */
    private function topCompanies(callable $open)
    {
        return Company::where('status', 'approved')
            ->with('user:id,role')
            ->withCount(['jobs' => $open])
            ->addSelect(['applications_count' => Application::selectRaw('count(*)')
                ->join('jobs', 'jobs.id', '=', 'applications.job_id')
                ->whereColumn('jobs.company_id', 'companies.id')])
            ->orderByDesc('applications_count')
            ->orderByDesc('jobs_count')
            ->orderBy('name')
            ->limit(5)
            ->get();
    }

    private function recent(): array
    {
        $row = fn ($item, $title, $note, $at) => [
            'id' => $item->id, 'title' => $title, 'note' => $note, 'status' => $item->status, 'at' => $at,
        ];

        return [
            'applications' => Application::with(['user:id,name', 'job:id,title'])->latest('applied_at')->limit(8)->get()
                ->map(fn ($item) => $row($item, $item->user?->name, $item->job?->title, $item->applied_at)),
            'jobs' => Job::with('company:id,name')->latest()->limit(8)->get()
                ->map(fn ($item) => $row($item, $item->title, $item->company?->name, $item->created_at)),
            'companies' => Company::with('user:id,email,role')->latest()->limit(8)->get()
                ->map(fn ($item) => $row($item, $item->name, $item->industry ?: $item->user?->email, $item->created_at)),
            'users' => User::latest()->limit(8)->get()
                ->map(fn ($item) => $row($item, $item->name, $item->email, $item->created_at) + ['role' => $item->role]),
        ];
    }
}
