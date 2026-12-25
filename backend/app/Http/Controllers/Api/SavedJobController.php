<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\SavedJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SavedJobController extends Controller
{
    /**
     * Get all saved jobs for the authenticated user
     */
    public function index(Request $request)
    {
        $savedJobs = $request->user()->savedJobs()
            ->ofShownCompany()
            ->with(['company.user:id,role', 'category', 'jobType'])
            ->orderByPivot('created_at', 'desc')
            ->paginate(min(max((int) $request->per_page, 10), 200));

        return response()->json([
            'success' => true,
            'data' => $savedJobs
        ]);
    }

    /**
     * Save a job
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'job_id' => 'required|exists:jobs,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $jobId = $request->job_id;

        // Check if job exists and is published
        $job = Job::where('id', $jobId)
            ->published()
            ->first();

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or no longer available'
            ], 404);
        }

        // Check if already saved
        $existing = SavedJob::where('user_id', $user->id)
            ->where('job_id', $jobId)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Job already saved'
            ], 400);
        }

        $savedJob = SavedJob::create([
            'user_id' => $user->id,
            'job_id' => $jobId,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Job saved successfully',
            'data' => $savedJob
        ], 201);
    }

    /**
     * Unsave a job
     */
    public function destroy(Request $request, $jobId)
    {
        $user = $request->user();

        $savedJob = SavedJob::where('user_id', $user->id)
            ->where('job_id', $jobId)
            ->first();

        if (!$savedJob) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found in saved list'
            ], 404);
        }

        $savedJob->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job removed from saved successfully'
        ]);
    }

    /**
     * Check if a job is saved by the user
     */
    public function check(Request $request, $jobId)
    {
        $user = $request->user();

        $isSaved = SavedJob::where('user_id', $user->id)
            ->where('job_id', $jobId)
            ->exists();

        return response()->json([
            'success' => true,
            'data' => [
                'is_saved' => $isSaved
            ]
        ]);
    }

    /**
     * Get saved job IDs (for bulk checking)
     */
    public function ids(Request $request)
    {
        $user = $request->user();

        $savedJobIds = SavedJob::where('user_id', $user->id)
            ->pluck('job_id');

        return response()->json([
            'success' => true,
            'data' => $savedJobIds
        ]);
    }

    /**
     * Get saved jobs count
     */
    public function count(Request $request)
    {
        $user = $request->user();

        $count = $user->savedJobs()->ofShownCompany()->count();

        return response()->json([
            'success' => true,
            'data' => [
                'count' => $count
            ]
        ]);
    }
}
