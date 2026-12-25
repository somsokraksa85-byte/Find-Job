<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Job;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ApplicationController extends Controller
{
    /**
     * Get all applications for the authenticated user (Seeker)
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // ✅ Get applications for the logged-in user
        $applications = Application::with(['job', 'job.company', 'job.category', 'job.jobType', 'resume', 'interviews'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }

    /**
     * Get a single application (Seeker)
     */
    public function show(Request $request, $id)
    {
        $application = $request->user()->applications()
            ->with(['job', 'job.company', 'job.category', 'resume', 'interviews'])
            ->find($id);

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $application
        ]);
    }

    /**
     * Apply for a job (Seeker)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'job_id' => 'required|exists:jobs,id',
            'resume_id' => 'nullable|exists:resumes,id',
            'cover_letter' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if job exists and is published
        $job = Job::where('id', $request->job_id)
            ->published()
            ->first();

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or no longer available'
            ], 404);
        }

        // Check if already applied
        $existing = Application::where('job_id', $request->job_id)
            ->where('user_id', $user->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already applied to this job'
            ], 400);
        }

        // Check if resume belongs to user
        if ($request->resume_id && !$user->resumes()->find($request->resume_id)) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found or does not belong to you'
            ], 404);
        }

        $application = Application::create([
            'job_id' => $request->job_id,
            'user_id' => $user->id,
            'resume_id' => $request->resume_id,
            'cover_letter' => $request->cover_letter,
            'status' => 'pending',
            'applied_at' => now(),
        ]);

        // Create notification for employer if company has an owner
        if ($job->company && $job->company->user_id) {
            $this->createNotification(
                $job->company->user_id,
                'ពាក្យសុំថ្មី',
                "{$user->name} បានដាក់ពាក្យសុំការងារ «{$job->title}»"
            );
        }

        // Create notification for seeker
        $this->createNotification(
            $user->id,
            'បានផ្ញើពាក្យសុំ',
            "ពាក្យសុំការងារ «{$job->title}» របស់អ្នកត្រូវបានផ្ញើហើយ"
        );

        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully',
            'data' => $application->load(['job', 'resume'])
        ], 201);
    }

    /**
     * Cancel/withdraw an application (Seeker)
     */
    public function destroy(Request $request, $id)
    {
        $application = $request->user()->applications()->find($id);

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        // Only allow cancellation if status is pending or reviewing
        if (!in_array($application->status, ['pending', 'reviewing'])) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot withdraw application at this stage'
            ], 400);
        }

        $job = $application->job;
        $application->delete();

        // Notify employer
        $this->createNotification(
            $job->company->user_id,
            'បានដកពាក្យសុំ',
            "{$request->user()->name} បានដកពាក្យសុំការងារ «{$job->title}»"
        );

        return response()->json([
            'success' => true,
            'message' => 'Application withdrawn successfully'
        ]);
    }

    /**
     * Get applications for employer's jobs (Employer)
     */
    public function employerApplications(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => true,
                'data' => []
            ]);
        }

        $jobIds = $company->jobs()->pluck('id');

        $applications = Application::with(['user:id,name,email,phone,avatar', 'job:id,title,status', 'resume', 'interviews'])
            ->whereIn('job_id', $jobIds)
            ->orderBy('created_at', 'desc')
            ->get()
            ->makeVisible(['employer_note', 'starred']);

        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }

    /**
     * Get applicants for a specific job (Employer)
     */
    public function jobApplications(Request $request, $jobId)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = $company->jobs()->find($jobId);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or does not belong to you'
            ], 404);
        }

        $applications = Application::with(['user', 'resume'])
            ->where('job_id', $jobId)
            ->orderBy('created_at', 'desc')
            ->get();

        $stats = [
            'total' => $applications->count(),
            'pending' => $applications->where('status', 'pending')->count(),
            'reviewing' => $applications->where('status', 'reviewing')->count(),
            'shortlisted' => $applications->where('status', 'shortlisted')->count(),
            'interview' => $applications->where('status', 'interview')->count(),
            'accepted' => $applications->where('status', 'accepted')->count(),
            'rejected' => $applications->where('status', 'rejected')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'applications' => $applications,
                'stats' => $stats
            ]
        ]);
    }

    /**
     * Update application status (Employer)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = $request->user();
        $query = Application::with(['job', 'user']);

        // Employers only reach applications for their own jobs, admins reach all
        if ($user->role !== 'admin') {
            $companyId = $user->company?->id;
            $query->whereHas('job', fn ($job) => $job->where('company_id', $companyId));
        }

        $application = $query->find($id);

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,reviewing,shortlisted,interview,accepted,rejected',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $application->status = $request->status;
        // Nothing changed, so there is nothing to tell the seeker
        if (!$application->isDirty('status')) {
            return response()->json(['success' => true, 'message' => 'Status not changed', 'data' => $application]);
        }
        $application->save();

        // Notify seeker about status change
        $statusMessages = [
            'reviewing' => 'កំពុងត្រូវបានពិនិត្យ',
            'shortlisted' => 'ជាប់ជម្រើសដំបូង',
            'interview' => 'ត្រូវបានជ្រើសរើសសម្រាប់សម្ភាសន៍',
            'accepted' => 'ត្រូវបានទទួលយក! សូមអបអរសាទរ!',
            'rejected' => 'មិនត្រូវបានជ្រើសរើសទេ។ កុំអស់សង្ឃឹម!',
        ];

        $message = $statusMessages[$request->status] ?? 'បានប្តូរស្ថានភាព';

        $this->createNotification(
            $application->user_id,
            'ស្ថានភាពពាក្យសុំ',
            "ពាក្យសុំការងារ «{$application->job->title}» {$message}"
        );

        return response()->json([
            'success' => true,
            'message' => 'Application status updated successfully',
            'data' => $application
        ]);
    }

    /**
     * Get application statistics (Employer)
     */
    public function stats(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $jobIds = $company->jobs()->pluck('id');

        $stats = [
            'total' => Application::whereIn('job_id', $jobIds)->count(),
            'pending' => Application::whereIn('job_id', $jobIds)->where('status', 'pending')->count(),
            'reviewing' => Application::whereIn('job_id', $jobIds)->where('status', 'reviewing')->count(),
            'shortlisted' => Application::whereIn('job_id', $jobIds)->where('status', 'shortlisted')->count(),
            'interview' => Application::whereIn('job_id', $jobIds)->where('status', 'interview')->count(),
            'accepted' => Application::whereIn('job_id', $jobIds)->where('status', 'accepted')->count(),
            'rejected' => Application::whereIn('job_id', $jobIds)->where('status', 'rejected')->count(),
            'today' => Application::whereIn('job_id', $jobIds)
                ->whereDate('created_at', today())
                ->count(),
            'this_week' => Application::whereIn('job_id', $jobIds)
                ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
                ->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Helper method to create notification
     */
    private function createNotification($userId, $title, $message)
    {
        Notification::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'type' => 'application',
            'read_at' => null,
        ]);
    }
}
