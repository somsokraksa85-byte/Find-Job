<?php

namespace App\Http\Controllers\Api;

use App\Support\Search;
use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Job;
use App\Models\Category;
use App\Models\Setting;
use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class JobController extends Controller
{
    /**
     * Get all jobs with pagination and filters
     */
    public function index(Request $request)
    {
        $query = Job::with(['company.user:id,role', 'category', 'jobType', 'skills'])
            ->published();

        // Search by keyword
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', Search::like(), "%{$request->search}%")
                    ->orWhere('description', Search::like(), "%{$request->search}%")
                    ->orWhere('location', Search::like(), "%{$request->search}%")
                    ->orWhereHas('company', fn ($c) => $c->where('name', Search::like(), "%{$request->search}%"));
            });
        }

        // Several choices are separated by commas: category_id=1,3
        foreach (['category_id', 'job_type_id', 'experience_level'] as $column) {
            $choices = array_filter(explode(',', (string) $request->input($column)));
            if (str_ends_with($column, '_id')) {
                $choices = array_map('intval', $choices);
            }
            if ($choices) {
                $query->whereIn($column, $choices);
            }
        }

        // Only jobs posted in the last days
        if ((int) $request->posted > 0) {
            $query->where('created_at', '>=', now()->subDays(min(365, (int) $request->posted)));
        }

        // Filter by location
        if ($request->location) {
            $query->where('location', Search::like(), "%{$request->location}%");
        }

        // Filter by salary range
        if ($request->salary_min) {
            $query->where('salary_min', '>=', $request->salary_min);
        }
        if ($request->salary_max) {
            $query->where('salary_max', '<=', $request->salary_max);
        }

        // Filter by skills
        if ($request->skills) {
            $skillIds = explode(',', $request->skills);
            $query->whereHas('skills', function ($q) use ($skillIds) {
                $q->whereIn('skills.id', $skillIds);
            });
        }

        // Sort
        $sortBy = $request->sort_by ?? 'created_at';
        $sortOrder = strtolower($request->sort_order ?? 'desc');
        if (!in_array($sortOrder, ['asc', 'desc'])) {
            $sortOrder = 'desc';
        }

        $allowedSortColumns = [
            'created_at' => 'created_at',
            'title' => 'title',
            'deadline' => 'deadline',
            'salary' => 'salary_min',
            'salary_min' => 'salary_min',
            'salary_max' => 'salary_max',
        ];

        $column = $allowedSortColumns[$sortBy] ?? 'created_at';
        // Jobs without a salary come last, and jobs with the same value keep their order on every page
        $query->orderByRaw("$column is null")->orderBy($column, $sortOrder)->orderByDesc('id');

        // Pagination
        $perPage = min(100, max(1, (int) ($request->per_page ?? Setting::publicValues()['jobs_per_page'])));
        $jobs = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get featured jobs
     */
    public function featured()
    {
        $jobs = Job::with(['company.user:id,role', 'category', 'jobType'])
            ->published()
            ->where('is_featured', true)
            ->orderBy('created_at', 'desc')
            ->limit(Setting::publicValues()['featured_jobs_limit'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get latest jobs
     */
    public function latest()
    {
        $jobs = Job::with(['company.user:id,role', 'category', 'jobType'])
            ->published()
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get a single job
     */
    public function show($id)
    {
        $job = Job::with(['company.user:id,role', 'category', 'jobType', 'skills'])
            ->ofShownCompany()
            ->where('status', 'published')
            ->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        $this->countView($job);

        return response()->json([
            'success' => true,
            'data' => $job
        ]);
    }

    /**
     * Get job by slug
     */
    public function showBySlug($slug)
    {
        $job = Job::with(['company.user:id,role', 'category', 'jobType', 'skills'])
            ->ofShownCompany()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->first();

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $job
        ]);
    }

    /**
     * Get similar jobs
     */
    public function similar($id)
    {
        $job = Job::find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        $similarJobs = Job::with(['company.user:id,role', 'category', 'jobType'])
            ->published()
            ->where('id', '!=', $id)
            ->where(function ($query) use ($job) {
                $query->where('category_id', $job->category_id)
                    ->orWhere('job_type_id', $job->job_type_id)
                    ->orWhere('location', $job->location);
            })
            // The same kind of work first, then the newest
            ->orderByRaw('case when category_id = ? then 0 else 1 end', [$job->category_id])
            ->latest()
            ->limit(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $similarJobs
        ]);
    }

    /**
     * Create a new job (Employer only)
     */
    public function store(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Please create your company profile first'
            ], 400);
        }

        if ($company->status !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Your company profile is not approved yet'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'requirements' => 'nullable|string',
            'responsibilities' => 'nullable|string',
            'category_id' => 'required|exists:categories,id',
            'job_type_id' => 'nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => $this->salaryMaxRule($request),
            'salary_type' => 'nullable|in:yearly,monthly,hourly',
            'location' => 'required|string|max:255',
            'experience_level' => 'nullable|string|max:50',
            'education' => 'nullable|string|max:100',
            'deadline' => 'required|date',
            'vacancies' => 'nullable|integer|min:1',
            'status' => 'nullable|in:draft,published,closed,expired',
            'skills' => 'nullable|array',
            'skills.*' => 'exists:skills,id',
        ]);
        $this->openJobNeedsTime($validator, $request->status ?? 'published', $request->deadline);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $job = Job::create([
            'company_id' => $company->id,
            'title' => $request->title,
            'slug' => Str::slug($request->title) . '-' . uniqid(),
            'description' => $request->description,
            'requirements' => $request->requirements,
            'responsibilities' => $request->responsibilities,
            'category_id' => $request->category_id,
            'job_type_id' => $request->job_type_id ?? 1,
            'salary_min' => $request->salary_min,
            'salary_max' => $request->salary_max,
            'salary_type' => $request->salary_type ?: 'monthly',
            'location' => $request->location,
            'experience_level' => $request->experience_level,
            'education' => $request->education,
            'deadline' => $request->deadline,
            'vacancies' => $request->vacancies ?? 1,
            'status' => $request->status ?? 'published',
            'is_featured' => false,
        ]);

        // Attach skills
        if ($request->skills) {
            $job->skills()->attach($request->skills);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job created successfully',
            'data' => $job->load(['company', 'category', 'jobType', 'skills'])
        ], 201);
    }

    /**
     * Update a job (Employer only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = Job::where('company_id', $company->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'requirements' => 'nullable|string',
            'responsibilities' => 'nullable|string',
            'category_id' => 'sometimes|required|exists:categories,id',
            'job_type_id' => 'sometimes|nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => $this->salaryMaxRule($request),
            'salary_type' => 'sometimes|nullable|in:yearly,monthly,hourly',
            'location' => 'sometimes|required|string|max:255',
            'experience_level' => 'nullable|string|max:50',
            'education' => 'nullable|string|max:100',
            'deadline' => 'sometimes|required|date',
            'vacancies' => 'nullable|integer|min:1',
            'status' => 'nullable|in:draft,published,closed,expired',
            'skills' => 'nullable|array',
            'skills.*' => 'exists:skills,id',
        ]);
        $this->openJobNeedsTime($validator, $request->status ?? $job->status, $request->deadline ?? $job->deadline);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Only validated fields; blank NOT NULL fields mean "leave unchanged"
        $data = collect($validator->validated())->except('skills')
            ->reject(fn ($value, $key) => $value === null
                && in_array($key, ['job_type_id', 'salary_type', 'vacancies', 'status']))
            ->all();
        $job->update($data);

        // Update skills
        if ($request->has('skills')) {
            $job->skills()->sync($request->skills ?? []);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job updated successfully',
            'data' => $job->load(['company', 'category', 'jobType', 'skills'])
        ]);
    }

    /** Counts a visitor once an hour. The company itself and admins do not count. */
    private function countView(Job $job): void
    {
        $user = auth('sanctum')->user();
        if ($user?->role === 'admin' || ($user && $user->id === $job->company?->user_id)) {
            return;
        }
        $visitor = $user?->id ?? sha1(request()->ip() . request()->userAgent());
        if (Cache::add("job-view:{$job->id}:$visitor", true, now()->addHour())) {
            // Not through the model: a visit is not a change of the job
            DB::table('jobs')->where('id', $job->id)->increment('views');
        }
    }

    /**
     * All jobs of the employer's company, with how each one is doing
     */
    public function mine(Request $request)
    {
        $company = $request->user()->company;
        if (!$company) {
            return response()->json(['success' => true, 'data' => []]);
        }

        Job::closeExpired();
        $jobs = $company->jobs()
            ->with(['category', 'jobType', 'skills:id,name'])
            ->withCount(['applications', 'savedBy as saved_count',
                'applications as recent_count' => fn ($query) => $query->where('applied_at', '>=', now()->subWeek())])
            ->latest()
            ->get();

        // How many applicants are in each step, for example { pending: 3, interview: 1 }
        $steps = Application::whereIn('job_id', $jobs->pluck('id'))
            ->selectRaw('job_id, status, count(*) as total')
            ->groupBy('job_id', 'status')->get()->groupBy('job_id');
        $jobs->each(function ($job) use ($steps) {
            $job->makeVisible('views');
            $job->setAttribute('steps', (object) ($steps->get($job->id)?->pluck('total', 'status')->all() ?? []));
        });

        return response()->json(['success' => true, 'data' => $jobs]);
    }

    /** The highest pay can stand alone, but may not be under the lowest */
    private function salaryMaxRule(Request $request): string
    {
        return 'nullable|numeric|min:0' . ($request->filled('salary_min') ? '|gte:salary_min' : '');
    }

    /** A job that people can apply for needs a last day that is not over */
    private function openJobNeedsTime($validator, string $status, $deadline): void
    {
        $validator->after(function ($validator) use ($status, $deadline) {
            if ($status === 'published' && !$validator->errors()->has('deadline')
                && \Carbon\Carbon::parse($deadline)->toDateString() < Job::today()) {
                $validator->errors()->add('deadline', 'ថ្ងៃផុតកំណត់ត្រូវតែជាថ្ងៃនេះ ឬថ្ងៃក្រោយ');
            }
        });
    }

    /** The employer's own job, or a 404 */
    private function ownJob(Request $request, $id): Job
    {
        return Job::where('company_id', $request->user()->company?->id)->findOrFail($id);
    }

    /**
     * Put or change the picture of a job (Employer only)
     */
    public function uploadImage(Request $request, $id)
    {
        $job = $this->ownJob($request, $id);
        $request->validate(['image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120']);

        $old = $job->image;
        $job->update(['image' => $request->file('image')->store('jobs/images', 'public')]);
        if ($old) {
            Storage::disk('public')->delete($old);
        }

        return response()->json(['success' => true, 'data' => $job->only('image', 'image_url')]);
    }

    /**
     * Remove the picture of a job (Employer only)
     */
    public function removeImage(Request $request, $id)
    {
        $job = $this->ownJob($request, $id);
        if ($job->image) {
            Storage::disk('public')->delete($job->image);
            $job->update(['image' => null]);
        }

        return response()->json(['success' => true, 'data' => $job->only('image', 'image_url')]);
    }

    /**
     * Delete a job (Employer only)
     */
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = Job::where('company_id', $company->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        // Check if job has applications
        if ($job->applications()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete job with existing applications'
            ], 400);
        }

        if ($job->image) {
            Storage::disk('public')->delete($job->image);
        }
        $job->skills()->detach();
        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully'
        ]);
    }

    /**
     * Update job status (Employer only)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = $request->user();
        // Admins manage every job, employers only their own
        $job = $user->role === 'admin'
            ? Job::find($id)
            : Job::where('company_id', $user->company?->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        // A new last day can be sent along, to open an expired job again
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:draft,published,closed,expired',
            'deadline' => 'sometimes|required|date|after_or_equal:' . Job::today(),
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $job->fill($validator->validated());
        if ($job->status === 'published' && substr($job->deadline, 0, 10) < Job::today()) {
            return response()->json([
                'success' => false,
                'message' => 'ការងារនេះផុតកំណត់ហើយ សូមជ្រើសរើសថ្ងៃផុតកំណត់ថ្មី'
            ], 422);
        }
        $job->save();

        return response()->json([
            'success' => true,
            'message' => 'Job status updated successfully',
            'data' => $job
        ]);
    }

    /**
     * Get jobs by company
     */
    public function byCompany($companyId)
    {
        $jobs = Job::with(['category', 'jobType'])
            ->where('company_id', $companyId)
            ->published()
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get job statistics
     */
    public function stats()
    {
        $stats = [
            'total_jobs' => Job::published()->count(),
            'total_companies' => \App\Models\Company::shown()->count(),
            'total_categories' => \App\Models\Category::where('status', 'active')->count(),
            'total_applications' => \App\Models\Application::count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get all job statuses (for dropdowns)
     */
    public function statuses()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'draft' => 'Draft',
                'published' => 'Published',
                'closed' => 'Closed',
                'expired' => 'Expired',
            ]
        ]);
    }

    /**
     * Get all salary types (for dropdowns)
     */
    public function salaryTypes()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'yearly' => 'Per Year',
                'monthly' => 'Per Month',
                'hourly' => 'Per Hour',
            ]
        ]);
    }

    /**
     * Get all experience levels (for dropdowns)
     */
    public function experienceLevels()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'entry' => 'Entry Level',
                'junior' => 'Junior',
                'mid' => 'Mid Level',
                'senior' => 'Senior',
                'lead' => 'Lead',
                'manager' => 'Manager',
                'director' => 'Director',
                'executive' => 'Executive',
            ]
        ]);
    }
}
