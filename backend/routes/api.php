<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ============ PUBLIC ROUTES (No Authentication) ============
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/settings/public', [\App\Http\Controllers\Api\AdminController::class, 'publicSettings']);
Route::middleware('throttle:6,1')->group(function () {
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
});

// ============ AUTHENTICATED ROUTES (All Users) ============
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/user', [AuthController::class, 'user']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
    // ✅ ADD PROFILE ROUTES HERE
    Route::post('/auth/logout-others', [AuthController::class, 'logoutOthers']);
    Route::get('/auth/profile', [AuthController::class, 'profile']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::get('/auth/notifications', [AccountController::class, 'notifications']);
    Route::put('/auth/notifications', [AccountController::class, 'updateNotifications']);
    Route::get('/auth/devices', [AccountController::class, 'devices']);
    Route::delete('/auth/devices/{id}', [AccountController::class, 'signOutDevice'])->whereNumber('id');
});

// ================================================================
// ============ CATEGORY ROUTES ============
// ================================================================
Route::prefix('categories')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\CategoryController::class, 'index']);
    Route::get('/paginate', [App\Http\Controllers\Api\CategoryController::class, 'paginate']);
    Route::get('/{id}', [App\Http\Controllers\Api\CategoryController::class, 'show']);
    Route::get('/slug/{slug}', [App\Http\Controllers\Api\CategoryController::class, 'showBySlug']);
    Route::get('/{id}/jobs', [App\Http\Controllers\Api\CategoryController::class, 'jobs']);

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\CategoryController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\CategoryController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\CategoryController::class, 'destroy']);
    });
});

// ================================================================
// ============ JOB TYPE ROUTES ============
// ================================================================
Route::prefix('job-types')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\JobTypeController::class, 'index']);
    Route::get('/{id}', [App\Http\Controllers\Api\JobTypeController::class, 'show']);
    Route::get('/{id}/jobs', [App\Http\Controllers\Api\JobTypeController::class, 'jobs']);

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\JobTypeController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\JobTypeController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\JobTypeController::class, 'destroy']);
    });
});

// ================================================================
// ============ SKILL ROUTES ============
// ================================================================
Route::prefix('skills')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\SkillController::class, 'index']);
    Route::get('/paginate', [App\Http\Controllers\Api\SkillController::class, 'paginate']);
    Route::get('/search', [App\Http\Controllers\Api\SkillController::class, 'search']);
    Route::get('/popular', [App\Http\Controllers\Api\SkillController::class, 'popular']);
    Route::get('/{id}', [App\Http\Controllers\Api\SkillController::class, 'show']);
    Route::get('/{id}/jobs', [App\Http\Controllers\Api\SkillController::class, 'jobs']);

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\SkillController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\SkillController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\SkillController::class, 'destroy']);
    });
});

// ================================================================
// ============ COMPANY ROUTES (Public + Employer + Seeker) ============
// ================================================================
Route::prefix('companies')->group(function () {

    // Public routes
    Route::get('/', [App\Http\Controllers\Api\CompanyController::class, 'index']);
    Route::get('/featured', [App\Http\Controllers\Api\CompanyController::class, 'featured']);
    Route::get('/search', [App\Http\Controllers\Api\CompanyController::class, 'search']);
    Route::get('/industries', [App\Http\Controllers\Api\CompanyController::class, 'industries']);
    Route::get('/filters', [App\Http\Controllers\Api\CompanyController::class, 'filters']);
    Route::get('/{id}', [App\Http\Controllers\Api\CompanyController::class, 'show']);
    Route::get('/slug/{slug}', [App\Http\Controllers\Api\CompanyController::class, 'showBySlug']);
    Route::get('/{id}/jobs', [App\Http\Controllers\Api\CompanyController::class, 'jobs']);
    Route::get('/{id}/reviews', [App\Http\Controllers\Api\CompanyController::class, 'reviews']);

    // Employer only routes
    Route::middleware(['auth:sanctum', 'role:employer'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\CompanyController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\CompanyController::class, 'update']);
        Route::post('/{id}/logo', [App\Http\Controllers\Api\CompanyController::class, 'uploadLogo']);
        Route::post('/{id}/cover', [App\Http\Controllers\Api\CompanyController::class, 'uploadCover']);
        Route::delete('/{id}/{image}', [App\Http\Controllers\Api\CompanyController::class, 'removeImage'])->whereIn('image', ['logo', 'cover']);
    });

    // Seeker only routes
    Route::middleware(['auth:sanctum', 'role:seeker'])->group(function () {
        Route::post('/{id}/follow', [App\Http\Controllers\Api\CompanyController::class, 'follow']);
        Route::delete('/{id}/unfollow', [App\Http\Controllers\Api\CompanyController::class, 'unfollow']);
        Route::get('/{id}/is-following', [App\Http\Controllers\Api\CompanyController::class, 'isFollowing']);
        Route::get('/followed', [App\Http\Controllers\Api\CompanyController::class, 'followed']);
        Route::get('/followed/ids', [App\Http\Controllers\Api\CompanyController::class, 'followedIds']);
    });
});

// ================================================================
// ============ JOB ROUTES (Public + Employer) ============
// ================================================================
Route::prefix('jobs')->group(function () {




    // Public routes
    Route::get('/', [App\Http\Controllers\Api\JobController::class, 'index']);
    Route::get('/featured', [App\Http\Controllers\Api\JobController::class, 'featured']);
    Route::get('/latest', [App\Http\Controllers\Api\JobController::class, 'latest']);
    Route::get('/statuses', [App\Http\Controllers\Api\JobController::class, 'statuses']);
    Route::get('/salary-types', [App\Http\Controllers\Api\JobController::class, 'salaryTypes']);
    Route::get('/experience-levels', [App\Http\Controllers\Api\JobController::class, 'experienceLevels']);
    Route::get('/stats', [App\Http\Controllers\Api\JobController::class, 'stats']);
    Route::get('/company/{companyId}', [App\Http\Controllers\Api\JobController::class, 'byCompany']);
    Route::get('/{id}', [App\Http\Controllers\Api\JobController::class, 'show']);
    Route::get('/slug/{slug}', [App\Http\Controllers\Api\JobController::class, 'showBySlug']);
    Route::get('/{id}/similar', [App\Http\Controllers\Api\JobController::class, 'similar']);

    // Employer only routes
    Route::middleware(['auth:sanctum', 'role:employer'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\JobController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\JobController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\JobController::class, 'destroy']);
        Route::put('/{id}/status', [App\Http\Controllers\Api\JobController::class, 'updateStatus']);
    });
});

// ================================================================
// ============ APPLICATION ROUTES ============
// ================================================================

// Seeker routes (apply, view own applications)
Route::middleware(['auth:sanctum', 'role:seeker'])->prefix('applications')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\ApplicationController::class, 'index']);
    Route::get('/{id}', [App\Http\Controllers\Api\ApplicationController::class, 'show']);
    Route::post('/', [App\Http\Controllers\Api\ApplicationController::class, 'store']);
    Route::delete('/{id}', [App\Http\Controllers\Api\ApplicationController::class, 'destroy']);
});

// Employer routes (view applicants, update status)
Route::middleware(['auth:sanctum', 'role:employer'])->prefix('employer')->group(function () {
    Route::get('/applications', [App\Http\Controllers\Api\ApplicationController::class, 'employerApplications']);
    Route::get('/applications/stats', [App\Http\Controllers\Api\ApplicationController::class, 'stats']);
    Route::get('/jobs/{jobId}/applications', [App\Http\Controllers\Api\ApplicationController::class, 'jobApplications']);
    Route::put('/applications/{id}/status', [App\Http\Controllers\Api\ApplicationController::class, 'updateStatus']);
    Route::get('/applications/{id}/profile', [App\Http\Controllers\Api\EmployerApplicantController::class, 'show'])->whereNumber('id');
    Route::put('/applications/{id}/note', [App\Http\Controllers\Api\EmployerApplicantController::class, 'note'])->whereNumber('id');
});

// ================================================================
// ============ INTERVIEW ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum'])->prefix('interviews')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\InterviewController::class, 'index']);
    Route::get('/upcoming', [App\Http\Controllers\Api\InterviewController::class, 'upcoming']);
    Route::get('/{id}', [App\Http\Controllers\Api\InterviewController::class, 'show']);

    Route::middleware(['role:employer'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\InterviewController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\InterviewController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\InterviewController::class, 'destroy']);
        Route::put('/{id}/reschedule', [App\Http\Controllers\Api\InterviewController::class, 'reschedule']);
    });
});

// ================================================================
// ============ NOTIFICATION ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum'])->prefix('notifications')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\NotificationController::class, 'index']);
    Route::get('/live', [App\Http\Controllers\Api\NotificationController::class, 'live']);
    Route::get('/unread', [App\Http\Controllers\Api\NotificationController::class, 'unread']);
    Route::get('/unread/count', [App\Http\Controllers\Api\NotificationController::class, 'unreadCount']);
    Route::put('/{id}/read', [App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    Route::put('/read-all', [App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
    Route::delete('/{id}', [App\Http\Controllers\Api\NotificationController::class, 'destroy']);
    Route::delete('/', [App\Http\Controllers\Api\NotificationController::class, 'destroyAll']);
});

// ================================================================
// ============ MESSAGE ROUTES ============
// ================================================================
// Photos and files of a chat: the signed link is the key, because an <img> cannot send the login
Route::get('messages/{id}/file', [App\Http\Controllers\Api\MessageController::class, 'file'])->name('messages.file');
// The same for a CV: a new browser tab cannot send the login
Route::get('resumes/{id}/file', [App\Http\Controllers\Api\ResumeController::class, 'file'])->name('resumes.file');

Route::middleware(['auth:sanctum'])->prefix('messages')->group(function () {
    Route::post('/typing', [App\Http\Controllers\Api\MessageController::class, 'typing']);
    Route::put('/chats/{userId}/pin', [App\Http\Controllers\Api\MessageController::class, 'pin']);
    Route::put('/{id}', [App\Http\Controllers\Api\MessageController::class, 'update']);
    Route::put('/{id}/reaction', [App\Http\Controllers\Api\MessageController::class, 'react']);
    Route::get('/', [App\Http\Controllers\Api\MessageController::class, 'index']);
    Route::get('/chat-users', [App\Http\Controllers\Api\MessageController::class, 'chatUsers']);
    Route::get('/conversation/{userId}', [App\Http\Controllers\Api\MessageController::class, 'conversation']);
    Route::get('/unread/count', [App\Http\Controllers\Api\MessageController::class, 'unreadCount']);
    Route::get('/application/{applicationId}', [App\Http\Controllers\Api\MessageController::class, 'byApplication']);
    Route::post('/', [App\Http\Controllers\Api\MessageController::class, 'store']);
    Route::put('/{id}/read', [App\Http\Controllers\Api\MessageController::class, 'markAsRead']);
    Route::delete('/{id}', [App\Http\Controllers\Api\MessageController::class, 'destroy']);
});

// ================================================================
// ============ SAVED JOBS ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum', 'role:seeker'])->prefix('saved-jobs')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\SavedJobController::class, 'index']);
    Route::get('/ids', [App\Http\Controllers\Api\SavedJobController::class, 'ids']);
    Route::get('/count', [App\Http\Controllers\Api\SavedJobController::class, 'count']);
    Route::get('/check/{jobId}', [App\Http\Controllers\Api\SavedJobController::class, 'check']);
    Route::post('/', [App\Http\Controllers\Api\SavedJobController::class, 'store']);
    Route::delete('/{jobId}', [App\Http\Controllers\Api\SavedJobController::class, 'destroy']);
});

// ================================================================
// ============ JOB ALERTS ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum', 'role:seeker'])->prefix('job-alerts')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\JobAlertController::class, 'index']);
    Route::get('/{id}', [App\Http\Controllers\Api\JobAlertController::class, 'show']);
    Route::get('/{id}/matching-jobs', [App\Http\Controllers\Api\JobAlertController::class, 'matchingJobs']);
    Route::post('/', [App\Http\Controllers\Api\JobAlertController::class, 'store']);
    Route::put('/{id}', [App\Http\Controllers\Api\JobAlertController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\JobAlertController::class, 'destroy']);
    Route::put('/{id}/toggle', [App\Http\Controllers\Api\JobAlertController::class, 'toggle']);
});

// ================================================================
// ============ REVIEW ROUTES ============
// ================================================================
Route::prefix('reviews')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\ReviewController::class, 'index']);
    Route::get('/featured', [App\Http\Controllers\Api\ReviewController::class, 'featured']);
    Route::get('/company/{companyId}', [App\Http\Controllers\Api\ReviewController::class, 'byCompany']);
    Route::get('/{id}', [App\Http\Controllers\Api\ReviewController::class, 'show']);

    Route::middleware(['auth:sanctum', 'role:seeker'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\ReviewController::class, 'store']);
        Route::put('/{id}', [App\Http\Controllers\Api\ReviewController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\ReviewController::class, 'destroy']);
    });

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::put('/{id}/approve', [App\Http\Controllers\Api\ReviewController::class, 'approve']);
        Route::put('/{id}/reject', [App\Http\Controllers\Api\ReviewController::class, 'reject']);
    });
});

// ================================================================
// ============ REPORT ROUTES ============
// ================================================================
Route::prefix('reports')->group(function () {
    Route::middleware(['auth:sanctum'])->group(function () {
        Route::post('/', [App\Http\Controllers\Api\ReportController::class, 'store']);
    });

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::get('/', [App\Http\Controllers\Api\ReportController::class, 'index']);
        Route::get('/stats', [App\Http\Controllers\Api\ReportController::class, 'stats']);
        Route::get('/{id}', [App\Http\Controllers\Api\ReportController::class, 'show'])->whereNumber('id');
        Route::put('/{id}/status', [App\Http\Controllers\Api\ReportController::class, 'updateStatus'])->whereNumber('id');
        Route::delete('/{id}', [App\Http\Controllers\Api\ReportController::class, 'destroy'])->whereNumber('id');
    });
});

// ================================================================
// ============ CONTACT ROUTES ============
// ================================================================
Route::prefix('contacts')->group(function () {
    Route::post('/', [App\Http\Controllers\Api\ContactController::class, 'store']);

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::get('/', [App\Http\Controllers\Api\ContactController::class, 'index']);
        Route::get('/stats', [App\Http\Controllers\Api\ContactController::class, 'stats']);
        Route::get('/{id}', [App\Http\Controllers\Api\ContactController::class, 'show'])->whereNumber('id');
        Route::put('/{id}/read', [App\Http\Controllers\Api\ContactController::class, 'markAsRead'])->whereNumber('id');
        Route::put('/{id}/reply', [App\Http\Controllers\Api\ContactController::class, 'reply'])->whereNumber('id');
        Route::put('/{id}/archive', [App\Http\Controllers\Api\ContactController::class, 'archive'])->whereNumber('id');
        Route::delete('/{id}', [App\Http\Controllers\Api\ContactController::class, 'destroy'])->whereNumber('id');
    });
});

// ================================================================
// ADMIN ROUTES
// ================================================================
Route::get('/articles', [App\Http\Controllers\Api\ArticleController::class, 'index']);
Route::get('/articles/{id}', [App\Http\Controllers\Api\ArticleController::class, 'show'])->whereNumber('id');

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    // Career tips. Changes are a POST too, because PHP reads uploaded files only from a POST.
    Route::get('/articles', [App\Http\Controllers\Api\ArticleController::class, 'all']);
    Route::post('/articles', [App\Http\Controllers\Api\ArticleController::class, 'store']);
    Route::post('/articles/{id}', [App\Http\Controllers\Api\ArticleController::class, 'update'])->whereNumber('id');
    Route::delete('/articles/{id}', [App\Http\Controllers\Api\ArticleController::class, 'destroy'])->whereNumber('id');

    Route::get('/overview', \App\Http\Controllers\Api\AdminOverviewController::class);

    // Dashboard
    Route::get('/dashboard', function () {
        return response()->json([
            'success' => true,
            'message' => 'Welcome Admin!',
            'data' => [
                'total_users' => \App\Models\User::count(),
                'total_companies' => \App\Models\Company::count(),
                'total_jobs' => \App\Models\Job::count(),
                'total_applications' => \App\Models\Application::count(),
            ]
        ]);
    });

    // ================================================================
    // ADMIN USERS
    // ================================================================
    Route::get('/users', function () {
        // Employers without their own photo are shown with the logo of their company
        $users = \App\Models\User::all();
        $users->where('role', 'employer')->load('company:id,user_id,name,logo')
            ->each(fn ($user) => $user->company?->setAppends(['logo_url']));

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    });

    Route::get('/users/{id}', function ($id) {
        $user = \App\Models\User::with(['company', 'applications'])->find($id);
        if (!$user) return response()->json(['success' => false, 'message' => 'User not found'], 404);
        return response()->json(['success' => true, 'data' => $user]);
    });

    Route::post('/users', [\App\Http\Controllers\Api\AdminController::class, 'storeUser']);
    Route::put('/users/{id}', [\App\Http\Controllers\Api\AdminController::class, 'updateUser']);
    Route::put('/users/{id}/status', [\App\Http\Controllers\Api\AdminController::class, 'updateUserStatus']);

    Route::delete('/users/{id}', function ($id, Request $request) {
        if ($request->user() && $request->user()->id == $id) {
            return response()->json(['success' => false, 'message' => 'Cannot delete your own admin account'], 400);
        }
        $user = \App\Models\User::find($id);
        if (!$user) return response()->json(['success' => false, 'message' => 'User not found'], 404);
        $user->delete();
        return response()->json(['success' => true, 'message' => 'User deleted successfully']);
    });

    // ================================================================
    // ADMIN COMPANIES - COMPLETE
    // ================================================================

    // GET all companies with logo URL
    Route::get('/companies', function (Request $request) {
        $query = \App\Models\Company::with(['user'])->withCount('jobs');

        if ($request->query('scope') === 'admin' || $request->query('managed') === 'admin') {
            $query->whereHas('user', function ($q) {
                $q->where('role', 'admin');
            });
        }

        $companies = $query->orderBy('created_at', 'desc')->get();

        $companies->each(function ($company) {
            if ($company->logo) {
                $company->logo_url = asset('storage/' . $company->logo);
            } else {
                $company->logo_url = null;
            }
        });

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    });

    // CREATE company
    Route::post('/companies', function (Request $request) {
        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:companies',
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'status' => 'nullable|in:pending,approved,rejected,suspended',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $adminUser = $request->user() ?: \App\Models\User::where('role', 'admin')->first();

        $company = \App\Models\Company::create([
            'user_id' => $adminUser->id ?? 1,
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
            'status' => $request->status ?? 'approved',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Company created successfully',
            'data' => $company
        ], 201);
    });

    // UPDATE company
    Route::put('/companies/{id}', function ($id, Request $request) {
        $company = \App\Models\Company::find($id);
        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255|unique:companies,name,' . $id,
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'sometimes|required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'status' => 'nullable|in:pending,approved,rejected,suspended',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company->update($request->all());

        // Add logo_url to response
        if ($company->logo) {
            $company->logo_url = asset('storage/' . $company->logo);
        }

        return response()->json([
            'success' => true,
            'message' => 'Company updated successfully',
            'data' => $company
        ]);
    });

    // UPDATE company status
    Route::put('/companies/{id}/status', function ($id, Request $request) {
        $company = \App\Models\Company::find($id);
        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'status' => 'required|in:pending,approved,rejected,suspended',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company->status = $request->status;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Company status updated successfully',
            'data' => $company
        ]);
    });

    // DELETE company
    Route::delete('/companies/{id}', function ($id) {
        $company = \App\Models\Company::find($id);
        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Delete logo if exists
        if ($company->logo) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($company->logo);
        }

        $company->delete();
        return response()->json([
            'success' => true,
            'message' => 'Company deleted successfully'
        ]);
    });

    // ✅ UPLOAD company logo - FIXED
    Route::post('/companies/{id}/logo', function ($id, Request $request) {
        $company = \App\Models\Company::find($id);
        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp,avif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Delete old logo
        if ($company->logo) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($company->logo);
        }

        // Store new logo
        $path = $request->file('logo')->store('companies/logos', 'public');
        $company->logo = $path;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Logo uploaded successfully',
            'data' => [
                'logo' => $path,
                'logo_url' => asset('storage/' . $path)
            ]
        ]);
    });

    // ================================================================
    // ADMIN APPLICATIONS
    // ================================================================
    Route::get('/applications', [\App\Http\Controllers\Api\AdminController::class, 'applications']);
    Route::put('/applications/{id}/status', [\App\Http\Controllers\Api\ApplicationController::class, 'updateStatus']);
    Route::delete('/applications/{id}', [\App\Http\Controllers\Api\AdminController::class, 'destroyApplication']);

    // ADMIN REVIEWS
    Route::get('/reviews', [\App\Http\Controllers\Api\AdminController::class, 'reviews']);
    Route::delete('/reviews/{id}', [\App\Http\Controllers\Api\AdminController::class, 'destroyReview']);

    // ================================================================
    // ADMIN JOBS
    // ================================================================
    Route::put('/jobs/{id}/status', [\App\Http\Controllers\Api\JobController::class, 'updateStatus']);
    Route::get('/jobs', function (Request $request) {
        \App\Models\Job::closeExpired();
        $query = \App\Models\Job::with(['company', 'company.user', 'category', 'jobType', 'skills'])->withCount('applications');

        if ($request->query('managed') === 'admin') {
            $query->whereHas('company.user', function ($q) {
                $q->where('role', 'admin');
            });
        }

        if ($request->filled('company_id')) {
            $query->where('company_id', $request->company_id);
        }

        return response()->json([
            'success' => true,
            'data' => $query->orderBy('created_at', 'desc')->get()
        ]);
    });

    Route::post('/jobs', function (Request $request) {
        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'company_id' => 'required|exists:companies,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category_id' => 'required|exists:categories,id',
            'location' => 'required|string|max:255',
            'deadline' => 'required|date|after_or_equal:' . \App\Models\Job::today(),
            'job_type_id' => 'nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0|gte:salary_min',
            'salary_type' => 'nullable|in:yearly,monthly,hourly',
            'vacancies' => 'nullable|integer|min:1',
            'status' => 'nullable|in:draft,published,closed,expired',
            'requirements' => 'nullable|string',
            'responsibilities' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company = \App\Models\Company::with('user')->find($request->company_id);
        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Enforce: Admin can ONLY post jobs under admin-created companies (for clients who don't register)
        // Registered employer companies cannot be accessed by admin to create jobs
        if ($company->user && $company->user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Admin can only create jobs for admin-created companies. Registered employer companies cannot be accessed.'
            ], 403);
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('jobs/images', 'public');
        } elseif ($request->filled('image') && is_string($request->image)) {
            $imagePath = $request->image;
        }

        $job = \App\Models\Job::create([
            'title' => $request->title,
            'image' => $imagePath,
            'slug' => \Illuminate\Support\Str::slug($request->title) . '-' . uniqid(),
            'description' => $request->description,
            'requirements' => $request->requirements,
            'responsibilities' => $request->responsibilities,
            'category_id' => $request->category_id,
            'job_type_id' => $request->job_type_id ?? 1,
            'company_id' => $company->id,
            'salary_min' => $request->salary_min,
            'salary_max' => $request->salary_max,
            'salary_type' => $request->salary_type ?: 'monthly',
            'location' => $request->location,
            'deadline' => $request->deadline,
            'vacancies' => $request->vacancies ?? 1,
            'status' => $request->status ?? 'published',
            'is_featured' => $request->is_featured ?? false,
        ]);

        if ($request->skills) {
            $job->skills()->attach($request->skills);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job created successfully for company ' . $company->name,
            'data' => $job->load(['category', 'jobType', 'company'])
        ], 201);
    });

    Route::put('/jobs/{id}', function ($id, Request $request) {
        $job = \App\Models\Job::with('company.user')->find($id);
        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        // If assigning to a different company, verify target company is admin-created
        if ($request->filled('company_id')) {
            $targetCompany = \App\Models\Company::with('user')->find($request->company_id);
            if (!$targetCompany) {
                return response()->json([
                    'success' => false,
                    'message' => 'Selected company not found'
                ], 404);
            }
            if (
                $targetCompany->id !== $job->company_id
                && $targetCompany->user
                && $targetCompany->user->role !== 'admin'
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Admin can only assign jobs to admin-created companies.'
                ], 403);
            }
        }

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'category_id' => 'sometimes|nullable|exists:categories,id',
            'job_type_id' => 'sometimes|nullable|exists:job_types,id',
            'location' => 'sometimes|required|string|max:255',
            'deadline' => 'sometimes|nullable|date',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'salary_type' => 'sometimes|nullable|in:yearly,monthly,hourly',
            'vacancies' => 'sometimes|nullable|integer|min:1',
            'status' => 'sometimes|nullable|in:draft,published,closed,expired',
            'is_featured' => 'sometimes|nullable|boolean',
        ]);

        $data = $request->except(['skills', 'image']);
        // These columns are NOT NULL: a blank form field means "leave unchanged"
        foreach (['company_id', 'category_id', 'job_type_id', 'salary_type', 'vacancies', 'status', 'is_featured', 'deadline'] as $field) {
            if (array_key_exists($field, $data) && $data[$field] === null) {
                unset($data[$field]);
            }
        }

        if ($request->hasFile('image')) {
            if ($job->image) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($job->image);
            }
            $data['image'] = $request->file('image')->store('jobs/images', 'public');
        } elseif ($request->has('image') && empty($request->image)) {
            if ($job->image) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($job->image);
            }
            $data['image'] = null;
        }

        $job->update($data);

        if ($request->has('skills')) {
            $job->skills()->sync($request->skills);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job updated successfully',
            'data' => $job->load(['category', 'jobType', 'company'])
        ]);
    });

    // Dedicated upload route for job image / poster
    Route::post('/jobs/{id}/image', function ($id, Request $request) {
        $job = \App\Models\Job::find($id);
        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp,avif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($job->image) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($job->image);
        }

        $path = $request->file('image')->store('jobs/images', 'public');
        $job->image = $path;
        $job->save();

        return response()->json([
            'success' => true,
            'message' => 'Job image uploaded successfully',
            'data' => [
                'image' => $path,
                'image_url' => asset('storage/' . $path)
            ]
        ]);
    });

    Route::delete('/jobs/{id}', function ($id) {
        $job = \App\Models\Job::find($id);
        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }
        if ($job->image) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($job->image);
        }
        $job->skills()->detach();
        $job->delete();
        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully'
        ]);
    });
    Route::get('/system', [\App\Http\Controllers\Api\AdminController::class, 'system']);
    // ✅ GET all settings
    Route::get('/settings', function () {
        $settings = \App\Models\Setting::all();
        $data = [];
        foreach ($settings as $setting) {
            $data[$setting->key] = $setting->value;
        }
        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    });

    // ✅ GET a single setting by key
    Route::get('/settings/{key}', function ($key) {
        $setting = \App\Models\Setting::where('key', $key)->first();
        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'data' => $setting
        ]);
    });

    // ✅ UPDATE all settings
    Route::put('/settings', [\App\Http\Controllers\Api\AdminController::class, 'updateSettings']);

});

// ================================================================
// ============ EMPLOYER ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum', 'role:employer'])->prefix('employer')->group(function () {
    Route::get('/overview', \App\Http\Controllers\Api\EmployerOverviewController::class);
    Route::get('/reviews', [\App\Http\Controllers\Api\EmployerReviewController::class, 'index']);
    Route::put('/reviews/{id}/reply', [\App\Http\Controllers\Api\EmployerReviewController::class, 'reply'])->whereNumber('id');
    Route::post('/reviews/{id}/report', [\App\Http\Controllers\Api\EmployerReviewController::class, 'report'])->whereNumber('id');
    Route::get('/dashboard', function (Request $request) {
        $user = $request->user();
        $company = $user->company;

        return response()->json([
            'success' => true,
            'message' => 'Welcome Employer!',
            'data' => [
                'user' => $user,
                'company' => $company,
                'total_jobs' => $company ? $company->jobs()->count() : 0,
                'total_applications' => $company ? $company->jobs()->withCount('applications')->get()->sum('applications_count') : 0,
            ]
        ]);
    });
    // ✅ Get jobs with applications count
    Route::get('/jobs', [\App\Http\Controllers\Api\JobController::class, 'mine']);

    Route::get('/company', function (Request $request) {
        $company = $request->user()->company;
        if (!$company) {
            return response()->json([
                'success' => true,
                'data' => null
            ]);
        }
        return response()->json([
            'success' => true,
            'data' => $company
        ]);
    });

    Route::put('/company', function (Request $request) {
        return app(\App\Http\Controllers\Api\CompanyController::class)
            ->update($request, $request->user()->company?->id);
    });

    // ✅ Create job - employer
    Route::post('/jobs', [\App\Http\Controllers\Api\JobController::class, 'store']);


    Route::post('/jobs/{id}/image', [\App\Http\Controllers\Api\JobController::class, 'uploadImage']);
    Route::delete('/jobs/{id}/image', [\App\Http\Controllers\Api\JobController::class, 'removeImage']);

    Route::get('/jobs/{id}', function ($id, Request $request) {
        \App\Models\Job::closeExpired();
        $company = $request->user()->company;
        $job = $company ? $company->jobs()->find($id) : null;
        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'data' => $job->load(['applications', 'skills', 'category', 'jobType'])
        ]);
    });

    Route::put('/jobs/{id}', [\App\Http\Controllers\Api\JobController::class, 'update']);

    Route::delete('/jobs/{id}', [\App\Http\Controllers\Api\JobController::class, 'destroy']);


});

// ================================================================
// ============ RESUME DOWNLOAD ROUTES (Authenticated: Seeker/Employer/Admin) ============
// ================================================================
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/resumes/{id}/download', [\App\Http\Controllers\Api\ResumeController::class, 'download']);
    Route::get('/seeker/resumes/{id}/download', [\App\Http\Controllers\Api\ResumeController::class, 'download']);
});

// ================================================================
// ============ SEEKER ROUTES ============
// ================================================================
Route::middleware(['auth:sanctum', 'role:seeker'])->prefix('seeker')->group(function () {
    Route::get('/dashboard', function (Request $request) {
        $user = $request->user();
        return response()->json([
            'success' => true,
            'message' => 'Welcome Seeker!',
            'data' => [
                'user' => $user,
                'total_applications' => $user->applications()->count(),
                'saved_jobs' => $user->savedJobs()->ofShownCompany()->count(),
            ]
        ]);
    });

    Route::get('/profile', function (Request $request) {
        return response()->json([
            'success' => true,
            'data' => $request->user()->load(['educations', 'experiences', 'skills'])
        ]);
    });

    Route::put('/profile', function (Request $request) {
        $user = $request->user();
        $user->update($request->only(['name', 'phone', 'avatar']));
        return response()->json([
            'success' => true,
            'message' => 'Profile updated',
            'data' => $user
        ]);
    });

    // Resumes (using ResumeController)
    Route::get('/resumes', [\App\Http\Controllers\Api\ResumeController::class, 'index']);
    Route::post('/resumes', [\App\Http\Controllers\Api\ResumeController::class, 'store']);
    Route::get('/resumes/{id}', [\App\Http\Controllers\Api\ResumeController::class, 'show']);
    Route::post('/resumes/{id}', [\App\Http\Controllers\Api\ResumeController::class, 'update']);
    Route::put('/resumes/{id}', [\App\Http\Controllers\Api\ResumeController::class, 'update']);
    Route::delete('/resumes/{id}', [\App\Http\Controllers\Api\ResumeController::class, 'destroy']);
    Route::get('/resumes/{id}/download', [\App\Http\Controllers\Api\ResumeController::class, 'download']);
    Route::put('/resumes/{id}/default', [\App\Http\Controllers\Api\ResumeController::class, 'setDefault']);

    Route::get('/educations', [\App\Http\Controllers\Api\EducationController::class, 'index']);
    Route::get('/educations/{id}', [\App\Http\Controllers\Api\EducationController::class, 'show']);

    Route::post('/educations', [\App\Http\Controllers\Api\EducationController::class, 'store']);

    Route::put('/educations/{id}', [\App\Http\Controllers\Api\EducationController::class, 'update']);

    Route::delete('/educations/{id}', [\App\Http\Controllers\Api\EducationController::class, 'destroy']);

    Route::get('/experiences', function (Request $request) {
        return response()->json([
            'success' => true,
            'data' => $request->user()->experiences
        ]);
    });

    Route::post('/experiences', function (Request $request) {
        $data = $request->all();
        if (empty($data['company_name']) && !empty($data['company'])) {
            $data['company_name'] = $data['company'];
        }
        if (empty($data['position']) && !empty($data['title'])) {
            $data['position'] = $data['title'];
        }
        if (isset($data['end_date']) && ($data['end_date'] === '' || $data['end_date'] === 'null')) {
            $data['end_date'] = null;
        }
        if (!empty($data['is_current'])) {
            $data['end_date'] = null;
        }

        $validator = \Illuminate\Support\Facades\Validator::make($data, [
            'company_name' => 'required|string|max:255',
            'position' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_current' => 'nullable|boolean',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $experience = $request->user()->experiences()->create($data);
        return response()->json([
            'success' => true,
            'message' => 'Experience added',
            'data' => $experience
        ], 201);
    });

    Route::put('/experiences/{id}', function ($id, Request $request) {
        $experience = $request->user()->experiences()->find($id);
        if (!$experience) {
            return response()->json([
                'success' => false,
                'message' => 'Experience not found'
            ], 404);
        }

        $data = $request->all();
        if (empty($data['company_name']) && !empty($data['company'])) {
            $data['company_name'] = $data['company'];
        }
        if (empty($data['position']) && !empty($data['title'])) {
            $data['position'] = $data['title'];
        }
        if (isset($data['end_date']) && ($data['end_date'] === '' || $data['end_date'] === 'null')) {
            $data['end_date'] = null;
        }
        if (!empty($data['is_current'])) {
            $data['end_date'] = null;
        }

        $data = collect($data)->only(['company_name', 'position', 'start_date', 'end_date', 'is_current', 'description'])->all();
        $validator = \Illuminate\Support\Facades\Validator::make($data, [
            'company_name' => 'sometimes|required|string|max:255',
            'position' => 'sometimes|required|string|max:255',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'nullable|date',
            'is_current' => 'sometimes|required|boolean',
            'description' => 'nullable|string',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $experience->update($data);
        return response()->json([
            'success' => true,
            'message' => 'Experience updated',
            'data' => $experience
        ]);
    });

    Route::delete('/experiences/{id}', function ($id, Request $request) {
        $experience = $request->user()->experiences()->find($id);
        if (!$experience) {
            return response()->json([
                'success' => false,
                'message' => 'Experience not found'
            ], 404);
        }
        $experience->delete();
        return response()->json([
            'success' => true,
            'message' => 'Experience deleted'
        ]);
    });

    Route::post('/skills', function (Request $request) {
        $request->validate(['name' => 'required|string|max:100', 'level' => 'nullable|in:beginner,intermediate,expert']);
        $skill = \App\Models\Skill::firstOrCreate(['name' => $request->name]);
        $request->user()->skills()->syncWithoutDetaching([$skill->id => ['level' => $request->level ?? 'beginner']]);
        return response()->json([
            'success' => true,
            'message' => 'Skill added',
            'data' => $skill
        ]);
    });

    Route::delete('/skills/{id}', function ($id, Request $request) {
        $request->user()->skills()->detach($id);
        return response()->json([
            'success' => true,
            'message' => 'Skill removed'
        ]);
    });

    Route::get('/applications', [\App\Http\Controllers\Api\ApplicationController::class, 'index']);

    Route::post('/applications', [\App\Http\Controllers\Api\ApplicationController::class, 'store']);

    Route::delete('/applications/{id}', [\App\Http\Controllers\Api\ApplicationController::class, 'destroy']);
});
