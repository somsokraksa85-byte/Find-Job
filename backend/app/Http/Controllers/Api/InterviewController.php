<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Interview;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class InterviewController extends Controller
{
    /**
     * Get all interviews for the authenticated user
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $interviews = [];

        if ($user->role === 'seeker') {
            // Get interviews for seeker's applications
            $applicationIds = $user->applications()->pluck('id');
            $interviews = Interview::with(['application', 'application.job', 'application.job.company'])
                ->whereIn('application_id', $applicationIds)
                ->orderBy('scheduled_at', 'asc')
                ->get();
        } elseif ($user->role === 'employer') {
            // Get interviews for employer's jobs
            $company = $user->company;
            if ($company) {
                $jobIds = $company->jobs()->pluck('id');
                $applicationIds = Application::whereIn('job_id', $jobIds)->pluck('id');
                $interviews = Interview::with(['application', 'application.user', 'application.job'])
                    ->whereIn('application_id', $applicationIds)
                    ->orderBy('scheduled_at', 'asc')
                    ->get();
            }
        }

        return response()->json([
            'success' => true,
            'data' => $interviews
        ]);
    }

    /**
     * Get a single interview
     */
    public function show(Request $request, $id)
    {
        $interview = Interview::with(['application', 'application.user', 'application.job'])->find($id);

        if (!$interview) {
            return response()->json([
                'success' => false,
                'message' => 'Interview not found'
            ], 404);
        }

        // Check if user has access
        $user = $request->user();
        $application = $interview->application;

        if ($user->role === 'seeker' && $application->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to view this interview'
            ], 403);
        }

        if ($user->role === 'employer') {
            $company = $user->company;
            if (!$company || $application->job->company_id !== $company->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You do not have permission to view this interview'
                ], 403);
            }
        }

        return response()->json([
            'success' => true,
            'data' => $interview
        ]);
    }

    /**
     * Schedule an interview (Employer only)
     */
    public function store(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'application_id' => 'required|exists:applications,id',
            'scheduled_at' => 'required|date|after:now',
            'location' => 'nullable|string|max:255',
            'meeting_link' => 'nullable|url:http,https|max:255',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check if application belongs to employer's company
        $application = Application::with(['job', 'user'])->find($request->application_id);
        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'Application not found'
            ], 404);
        }

        if ($application->job->company_id !== $company->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to schedule an interview for this application'
            ], 403);
        }

        // Check if interview already exists
        $existing = Interview::where('application_id', $request->application_id)->first();
        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'An interview is already scheduled for this application'
            ], 400);
        }

        $interview = Interview::create([
            'application_id' => $request->application_id,
            'scheduled_at' => $request->scheduled_at,
            'location' => $request->location,
            'meeting_link' => $request->meeting_link,
            'notes' => $request->notes,
            'status' => 'scheduled',
        ]);

        // Update application status to 'interview'
        $application->status = 'interview';
        $application->save();

        // Notify seeker
        $this->createNotification(
            $application->user_id,
            'ការណាត់សម្ភាសន៍',
            "អ្នកត្រូវបានអញ្ជើញសម្ភាសន៍សម្រាប់ «{$application->job->title}» នៅ {$this->when($interview)}"
        );

        // Notify employer
        $this->createNotification(
            $user->id,
            'ការណាត់សម្ភាសន៍',
            "បានណាត់សម្ភាសន៍ {$application->user->name} សម្រាប់ «{$application->job->title}»"
        );

        return response()->json([
            'success' => true,
            'message' => 'Interview scheduled successfully',
            'data' => $interview->load(['application', 'application.user'])
        ], 201);
    }

    /**
     * Update interview (Employer only)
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

        $interview = Interview::with('application')->find($id);

        if (!$interview) {
            return response()->json([
                'success' => false,
                'message' => 'Interview not found'
            ], 404);
        }

        if ($interview->application->job->company_id !== $company->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to update this interview'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'scheduled_at' => 'sometimes|required|date|after:now',
            'location' => 'nullable|string|max:255',
            'meeting_link' => 'nullable|url:http,https|max:255',
            'notes' => 'nullable|string',
            'status' => 'sometimes|required|in:scheduled,completed,cancelled,rescheduled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $interview->update($validator->validated());

        // Notify seeker about update
        if ($interview->wasChanged(['status', 'scheduled_at', 'location', 'meeting_link', 'notes'])) {
            $this->createNotification(
                $interview->application->user_id,
                'ការសម្ភាសន៍បានផ្លាស់ប្តូរ',
                "ការសម្ភាសន៍សម្រាប់ «{$interview->application->job->title}» បានផ្លាស់ប្តូរ៖ {$this->when($interview)}"
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Interview updated successfully',
            'data' => $interview->load(['application', 'application.user'])
        ]);
    }

    /**
     * Cancel interview (Employer only)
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

        $interview = Interview::with('application')->find($id);

        if (!$interview) {
            return response()->json([
                'success' => false,
                'message' => 'Interview not found'
            ], 404);
        }

        if ($interview->application->job->company_id !== $company->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to cancel this interview'
            ], 403);
        }

        $interview->delete();

        // Notify seeker
        $this->createNotification(
            $interview->application->user_id,
            'ការសម្ភាសន៍ត្រូវបានលុបចោល',
            "ការសម្ភាសន៍សម្រាប់ «{$interview->application->job->title}» ត្រូវបានលុបចោល"
        );

        return response()->json([
            'success' => true,
            'message' => 'Interview cancelled successfully'
        ]);
    }

    /**
     * Reschedule interview (Employer only)
     */
    public function reschedule(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $interview = Interview::with('application')->find($id);

        if (!$interview) {
            return response()->json([
                'success' => false,
                'message' => 'Interview not found'
            ], 404);
        }

        if ($interview->application->job->company_id !== $company->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to reschedule this interview'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'scheduled_at' => 'required|date|after:now',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $interview->scheduled_at = $request->scheduled_at;
        $interview->status = 'rescheduled';
        if ($request->notes) {
            $interview->notes = $request->notes;
        }
        $interview->save();

        // Notify seeker
        $this->createNotification(
            $interview->application->user_id,
            'បានប្តូរពេលសម្ភាសន៍',
            "ការសម្ភាសន៍សម្រាប់ «{$interview->application->job->title}» ប្តូរទៅ {$this->when($interview)}"
        );

        return response()->json([
            'success' => true,
            'message' => 'Interview rescheduled successfully',
            'data' => $interview
        ]);
    }

    /**
     * Get upcoming interviews
     */
    public function upcoming(Request $request)
    {
        $user = $request->user();
        $interviews = [];

        if ($user->role === 'seeker') {
            $applicationIds = $user->applications()->pluck('id');
            $interviews = Interview::with(['application', 'application.job', 'application.job.company'])
                ->whereIn('application_id', $applicationIds)
                ->where('scheduled_at', '>=', now())
                ->where('status', 'scheduled')
                ->orderBy('scheduled_at', 'asc')
                ->limit(10)
                ->get();
        } elseif ($user->role === 'employer') {
            $company = $user->company;
            if ($company) {
                $jobIds = $company->jobs()->pluck('id');
                $applicationIds = Application::whereIn('job_id', $jobIds)->pluck('id');
                $interviews = Interview::with(['application', 'application.user', 'application.job'])
                    ->whereIn('application_id', $applicationIds)
                    ->where('scheduled_at', '>=', now())
                    ->where('status', 'scheduled')
                    ->orderBy('scheduled_at', 'asc')
                    ->limit(10)
                    ->get();
            }
        }

        return response()->json([
            'success' => true,
            'data' => $interviews
        ]);
    }

    /** Day and time in Cambodia, for notifications */
    private function when(Interview $interview): string
    {
        return $interview->scheduled_at->copy()->setTimezone('Asia/Phnom_Penh')->format('d/m/Y H:i');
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
            'type' => 'interview',
            'read_at' => null,
        ]);
    }
}
