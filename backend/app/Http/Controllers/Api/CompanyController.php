<?php

namespace App\Http\Controllers\Api;

use App\Support\Search;
use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Job;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class CompanyController extends Controller
{
    /**
     * The companies page: search, filters and sorting.
     * industry and size accept several choices with a comma between them.
     */
    public function index(Request $request)
    {
        $many = fn (string $key) => array_values(array_filter(array_map('trim', explode(',', (string) $request->input($key)))));
        $companies = Company::with('user:id,role')->withStats()->shown();

        if ($search = trim((string) $request->search)) {
            $companies->where(function ($query) use ($search) {
                foreach (['name', 'industry', 'description', 'city', 'province'] as $column) {
                    $query->orWhere($column, Search::like(), "%{$search}%");
                }
            });
        }
        if ($location = trim((string) $request->location)) {
            $companies->where(fn ($query) => $query
                ->where('city', Search::like(), "%{$location}%")
                ->orWhere('province', Search::like(), "%{$location}%"));
        }
        if ($industries = $many('industry')) {
            $companies->whereIn('industry', $industries);
        }
        if ($sizes = $many('size')) {
            $companies->whereIn('company_size', $sizes);
        }
        if ($request->boolean('hiring')) {
            $companies->whereHas('jobs', fn ($jobs) => $jobs->published());
        }
        if ($rating = (int) $request->rating) {
            $companies->whereIn('companies.id', Review::shown()->select('company_id')->groupBy('company_id')->havingRaw('avg(rating) >= ?', [$rating]));
        }
        // Only a job seeker follows companies; the choice means nothing for anyone else
        if ($request->boolean('following') && $user = $request->user('sanctum')) {
            $companies->whereHas('followers', fn ($followers) => $followers->where('users.id', $user->id));
        }

        match ($request->sort) {
            'rating' => $companies
                ->orderByDesc(Review::shown()->selectRaw('coalesce(avg(rating), 0)')->whereColumn('company_id', 'companies.id'))
                ->orderByDesc('reviews_count'),
            'newest' => $companies->orderByDesc('companies.created_at'),
            'name' => $companies->orderBy('name'),
            default => $companies->orderByDesc('open_jobs_count'),
        };

        return response()->json([
            'success' => true,
            'data' => $companies->orderBy('companies.id')->paginate(min(100, max(1, (int) $request->input('per_page', 10)))),
        ]);
    }

    /**
     * The choices for the filters of the companies page, with how many companies each one has
     */
    public function filters()
    {
        $count = fn (string $column) => Company::shown()
            ->whereNotNull($column)->where($column, '!=', '')
            ->selectRaw("{$column} as name, count(*) as count")
            ->groupBy($column)->orderByDesc('count')->orderBy($column)
            ->toBase()->get();

        return response()->json([
            'success' => true,
            'data' => [
                'industries' => $count('industry'),
                'sizes' => $count('company_size'),
                'companies' => Company::shown()->count(),
                'open_jobs' => Job::published()->count(),
            ],
        ]);
    }

    /**
     * The ids of the companies the job seeker follows
     */
    public function followedIds(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()->followedCompanies()->pluck('companies.id'),
        ]);
    }

    /**
     * The companies with the most open jobs, for the home page
     */
    public function featured()
    {
        $companies = Company::with('user:id,role')->withStats()
            ->shown()
            ->orderByDesc('open_jobs_count')
            ->orderBy('id')
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    /**
     * Search companies
     */
    public function search(Request $request)
    {
        $query = $request->q;
        $industry = $request->industry;
        $location = $request->location;

        $companies = Company::with('user:id,role')->shown();

        if ($query) {
            $companies->where(function ($q) use ($query) {
                $q->where('name', Search::like(), "%{$query}%")
                    ->orWhere('description', Search::like(), "%{$query}%");
            });
        }

        if ($industry) {
            $companies->where('industry', $industry);
        }

        if ($location) {
            $companies->where(function ($q) use ($location) {
                $q->where('city', Search::like(), "%{$location}%")
                    ->orWhere('province', Search::like(), "%{$location}%");
            });
        }

        $result = $companies->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    /**
     * Get a single company
     */
    public function show($id)
    {
        $company = Company::with([
            'jobs' => function ($query) {
                $query->published()->with(['category', 'jobType'])->orderBy('created_at', 'desc');
            },
            'reviews' => function ($query) {
                $query->where('status', '!=', 'rejected')->with('user:id,name,avatar')->orderBy('created_at', 'desc');
            }
        ])->withCount('followers')->shown()->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Calculate average rating
        $company->average_rating = round($company->reviews->avg('rating') ?? 0, 1);
        $company->total_reviews = $company->reviews->count();

        return response()->json([
            'success' => true,
            'data' => $company
        ]);
    }

    /**
     * Get company by slug
     */
    public function showBySlug($slug)
    {
        $company = Company::with(['jobs' => fn ($query) => $query->published(), 'reviews' => function ($query) {
            $query->where('status', '!=', 'rejected')->orderBy('created_at', 'desc');
        }])->shown()->where('name', Search::like(), "%{$slug}%")->first();

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $company->average_rating = $company->reviews->avg('rating') ?? 0;
        $company->total_reviews = $company->reviews->count();

        return response()->json([
            'success' => true,
            'data' => $company
        ]);
    }

    /**
     * Create company profile (Employer only)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        // Check if user already has a company
        if ($user->company) {
            return response()->json([
                'success' => false,
                'message' => 'You already have a company profile'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:companies',
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company = Company::create([
            'user_id' => $user->id,
            'name' => $request->name,
            'description' => $request->description,
            'industry' => $request->industry,
            'company_size' => $request->company_size,
            'website' => $request->website,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'city' => $request->city,
            'province' => $request->province,
            'country' => $request->country,
            'status' => \App\Models\Setting::newCompanyStatus(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Company profile created successfully. Waiting for admin approval.',
            'data' => $company
        ], 201);
    }

    /**
     * Update company profile (Employer only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255|unique:companies,name,' . $id,
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Company profile updated successfully',
            'data' => $company
        ]);
    }

    /**
     * Upload company logo (Employer only)
     */
    public function uploadLogo(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp,avif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Delete old logo if exists
        if ($company->logo) {
            Storage::disk('public')->delete($company->logo);
        }

        $path = $request->file('logo')->store('companies/logos', 'public');

        $company->logo = $path;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Logo uploaded successfully',
            'data' => [
                'logo_url' => $company->logo_url
            ]
        ]);
    }

    /**
     * Upload company cover image (Employer only)
     */
    public function uploadCover(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'cover_image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($company->cover_image) {
            Storage::disk('public')->delete($company->cover_image);
        }

        $path = $request->file('cover_image')->store('companies/covers', 'public');

        $company->cover_image = $path;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Cover image uploaded successfully',
            'data' => [
                'cover_url' => $company->cover_image_url
            ]
        ]);
    }

    /**
     * Remove the logo or the cover image (Employer only)
     */
    public function removeImage(Request $request, $id, string $image)
    {
        $company = Company::where('user_id', $request->user()->id)->findOrFail($id);
        $field = $image === 'cover' ? 'cover_image' : 'logo';

        if ($company->$field) {
            Storage::disk('public')->delete($company->$field);
            $company->update([$field => null]);
        }

        return response()->json(['success' => true, 'data' => $company]);
    }

    /**
     * Get company jobs
     */
    public function jobs($id)
    {
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $jobs = $company->jobs()
            ->with(['category', 'jobType'])
            ->published()
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get company reviews
     */
    public function reviews($id)
    {
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $reviews = $company->reviews()
            ->with('user:id,name,avatar')
            ->where('status', '!=', 'rejected')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $reviews
        ]);
    }

    /**
     * Follow a company (Seeker only)
     */
    public function follow(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Idempotent follow
        if (!$user->followedCompanies()->where('company_id', $id)->exists()) {
            $user->followedCompanies()->attach($id);
        }

        return response()->json([
            'success' => true,
            'is_following' => true,
            'message' => 'Company followed successfully'
        ]);
    }

    /**
     * Unfollow a company (Seeker only)
     */
    public function unfollow(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $user->followedCompanies()->detach($id);

        return response()->json([
            'success' => true,
            'message' => 'Company unfollowed successfully'
        ]);
    }

    /**
     * Check if user is following a company
     */
    public function isFollowing(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $isFollowing = $user->followedCompanies()->where('company_id', $id)->exists();

        return response()->json([
            'success' => true,
            'data' => [
                'is_following' => $isFollowing
            ]
        ]);
    }

    /**
     * Get companies followed by user (Seeker only)
     */
    public function followed(Request $request)
    {
        $user = $request->user();
        $companies = $user->followedCompanies()->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    /**
     * Get industries list
     */
    public function industries()
    {
        $industries = Company::shown()
            ->distinct()
            ->pluck('industry')
            ->filter()
            ->values();

        return response()->json([
            'success' => true,
            'data' => $industries
        ]);
    }
}
