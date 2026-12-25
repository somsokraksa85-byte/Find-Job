<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Experience;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ExperienceController extends Controller
{
    /**
     * Get all experiences for the authenticated user
     */
    public function index(Request $request)
    {
        $experiences = $request->user()->experiences()
            ->orderBy('is_current', 'desc')
            ->orderBy('start_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $experiences
        ]);
    }

    /**
     * Get a single experience
     */
    public function show(Request $request, $id)
    {
        $experience = $request->user()->experiences()->find($id);

        if (!$experience) {
            return response()->json([
                'success' => false,
                'message' => 'Experience not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $experience
        ]);
    }

    /**
     * Create a new experience
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:255',
            'position' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after:start_date',
            'description' => 'nullable|string',
            'is_current' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();
        $data['is_current'] = $request->is_current ?? false;

        // If current, set end_date to null
        if ($data['is_current']) {
            $data['end_date'] = null;
        }

        $experience = $request->user()->experiences()->create($data);

        return response()->json([
            'success' => true,
            'message' => 'Experience added successfully',
            'data' => $experience
        ], 201);
    }

    /**
     * Update an experience
     */
    public function update(Request $request, $id)
    {
        $experience = $request->user()->experiences()->find($id);

        if (!$experience) {
            return response()->json([
                'success' => false,
                'message' => 'Experience not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'company_name' => 'sometimes|required|string|max:255',
            'position' => 'sometimes|required|string|max:255',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'nullable|date|after:start_date',
            'description' => 'nullable|string',
            'is_current' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();

        // If current is true, set end_date to null
        if (isset($data['is_current']) && $data['is_current']) {
            $data['end_date'] = null;
        }

        $experience->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Experience updated successfully',
            'data' => $experience
        ]);
    }

    /**
     * Delete an experience
     */
    public function destroy(Request $request, $id)
    {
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
            'message' => 'Experience deleted successfully'
        ]);
    }
}
