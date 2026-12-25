<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class JobTypeController extends Controller
{
    /**
     * Get all job types
     */
    public function index()
    {
        $jobTypes = JobType::withCount('jobs')->get();

        return response()->json([
            'success' => true,
            'data' => $jobTypes
        ]);
    }

    /**
     * Get a single job type
     */
    public function show($id)
    {
        $jobType = JobType::find($id);

        if (!$jobType) {
            return response()->json([
                'success' => false,
                'message' => 'Job type not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $jobType
        ]);
    }

    /**
     * Create a new job type (Admin only)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:50|unique:job_types',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $jobType = JobType::create([
            'name' => $request->name,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Job type created successfully',
            'data' => $jobType
        ], 201);
    }

    /**
     * Update a job type (Admin only)
     */
    public function update(Request $request, $id)
    {
        $jobType = JobType::find($id);

        if (!$jobType) {
            return response()->json([
                'success' => false,
                'message' => 'Job type not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:50|unique:job_types,name,' . $id,
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $jobType->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Job type updated successfully',
            'data' => $jobType
        ]);
    }

    /**
     * Delete a job type (Admin only)
     */
    public function destroy($id)
    {
        $jobType = JobType::find($id);

        if (!$jobType) {
            return response()->json([
                'success' => false,
                'message' => 'Job type not found'
            ], 404);
        }

        // Check if job type has jobs
        if ($jobType->jobs()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete job type with associated jobs'
            ], 400);
        }

        $jobType->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job type deleted successfully'
        ]);
    }

    /**
     * Get all jobs with this job type
     */
    public function jobs($id)
    {
        $jobType = JobType::find($id);

        if (!$jobType) {
            return response()->json([
                'success' => false,
                'message' => 'Job type not found'
            ], 404);
        }

        $jobs = $jobType->jobs()->published()->with(['company.user:id,role', 'category'])->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }
}
