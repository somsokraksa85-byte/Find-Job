<?php

namespace App\Http\Controllers\Api;

use App\Support\Search;
use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\JobAlert;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class JobAlertController extends Controller
{
    /**
     * Get all job alerts for the authenticated user
     */
    public function index(Request $request)
    {
        $alerts = $request->user()->jobAlerts()
            ->with(['category', 'jobType'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $alerts
        ]);
    }

    /**
     * Get a single job alert
     */
    public function show(Request $request, $id)
    {
        $alert = $request->user()->jobAlerts()
            ->with(['category', 'jobType'])
            ->find($id);

        if (!$alert) {
            return response()->json([
                'success' => false,
                'message' => 'Job alert not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $alert
        ]);
    }

    /**
     * Create a new job alert
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'keyword' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:categories,id',
            'location' => 'nullable|string|max:255',
            'job_type_id' => 'nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $alert = $request->user()->jobAlerts()->create([
            'keyword' => $request->keyword,
            'category_id' => $request->category_id,
            'location' => $request->location,
            'job_type_id' => $request->job_type_id,
            'salary_min' => $request->salary_min,
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Job alert created successfully',
            'data' => $alert
        ], 201);
    }

    /**
     * Update a job alert
     */
    public function update(Request $request, $id)
    {
        $alert = $request->user()->jobAlerts()->find($id);

        if (!$alert) {
            return response()->json([
                'success' => false,
                'message' => 'Job alert not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'keyword' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:categories,id',
            'location' => 'nullable|string|max:255',
            'job_type_id' => 'nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $alert->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Job alert updated successfully',
            'data' => $alert
        ]);
    }

    /**
     * Delete a job alert
     */
    public function destroy(Request $request, $id)
    {
        $alert = $request->user()->jobAlerts()->find($id);

        if (!$alert) {
            return response()->json([
                'success' => false,
                'message' => 'Job alert not found'
            ], 404);
        }

        $alert->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job alert deleted successfully'
        ]);
    }

    /**
     * Toggle job alert active status
     */
    public function toggle(Request $request, $id)
    {
        $alert = $request->user()->jobAlerts()->find($id);

        if (!$alert) {
            return response()->json([
                'success' => false,
                'message' => 'Job alert not found'
            ], 404);
        }

        $alert->is_active = !$alert->is_active;
        $alert->save();

        return response()->json([
            'success' => true,
            'message' => $alert->is_active ? 'Job alert activated' : 'Job alert deactivated',
            'data' => $alert
        ]);
    }

    /**
     * Get matching jobs for an alert
     */
    public function matchingJobs(Request $request, $id)
    {
        $alert = $request->user()->jobAlerts()->find($id);

        if (!$alert) {
            return response()->json([
                'success' => false,
                'message' => 'Job alert not found'
            ], 404);
        }

        $query = \App\Models\Job::with(['company.user:id,role', 'category', 'jobType'])
            ->published();

        if ($alert->keyword) {
            $query->where(function ($q) use ($alert) {
                $q->where('title', Search::like(), "%{$alert->keyword}%")
                    ->orWhere('description', Search::like(), "%{$alert->keyword}%");
            });
        }

        if ($alert->category_id) {
            $query->where('category_id', $alert->category_id);
        }

        if ($alert->job_type_id) {
            $query->where('job_type_id', $alert->job_type_id);
        }

        if ($alert->location) {
            $query->where('location', Search::like(), "%{$alert->location}%");
        }

        if ($alert->salary_min) {
            $query->where('salary_min', '>=', $alert->salary_min);
        }

        $jobs = $query->limit(20)->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }
}
