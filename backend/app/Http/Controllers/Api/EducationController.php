<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Education;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EducationController extends Controller
{
    /**
     * Get all educations for the authenticated user
     */
    public function index(Request $request)
    {
        $educations = $request->user()->educations()
            ->orderBy('start_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $educations
        ]);
    }

    /**
     * Get a single education
     */
    public function show(Request $request, $id)
    {
        $education = $request->user()->educations()->find($id);

        if (!$education) {
            return response()->json([
                'success' => false,
                'message' => 'Education not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $education
        ]);
    }

    /**
     * Create a new education
     */
    public function store(Request $request)
    {
        if (!$request->filled('school') && $request->filled('institution')) {
            $request->merge(['school' => $request->institution]);
        }

        $validator = Validator::make($request->all(), [
            'school' => 'required|string|max:255',
            'degree' => 'required|string|max:100',
            'field_of_study' => 'nullable|string|max:100',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $education = $request->user()->educations()->create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Education added successfully',
            'data' => $education
        ], 201);
    }

    /**
     * Update an education
     */
    public function update(Request $request, $id)
    {
        $education = $request->user()->educations()->find($id);

        if (!$education) {
            return response()->json([
                'success' => false,
                'message' => 'Education not found'
            ], 404);
        }

        if (!$request->filled('school') && $request->filled('institution')) {
            $request->merge(['school' => $request->institution]);
        }

        $validator = Validator::make($request->all(), [
            'school' => 'sometimes|required|string|max:255',
            'degree' => 'sometimes|required|string|max:100',
            'field_of_study' => 'nullable|string|max:100',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $education->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Education updated successfully',
            'data' => $education
        ]);
    }

    /**
     * Delete an education
     */
    public function destroy(Request $request, $id)
    {
        $education = $request->user()->educations()->find($id);

        if (!$education) {
            return response()->json([
                'success' => false,
                'message' => 'Education not found'
            ], 404);
        }

        $education->delete();

        return response()->json([
            'success' => true,
            'message' => 'Education deleted successfully'
        ]);
    }
}
