<?php

namespace App\Http\Controllers\Api;

use App\Support\Search;
use App\Http\Controllers\Controller;
use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SkillController extends Controller
{
    /**
     * Get all skills
     */
    public function index()
    {
        $skills = Skill::withCount('jobs')->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $skills
        ]);
    }

    /**
     * Get skills with pagination
     */
    public function paginate(Request $request)
    {
        $perPage = $request->per_page ?? 10;
        $skills = Skill::paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $skills
        ]);
    }

    /**
     * Search skills
     */
    public function search(Request $request)
    {
        $query = $request->q;

        if (!$query) {
            return $this->index();
        }

        $skills = Skill::where('name', Search::like(), "%{$query}%")
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $skills
        ]);
    }

    /**
     * Get a single skill
     */
    public function show($id)
    {
        $skill = Skill::find($id);

        if (!$skill) {
            return response()->json([
                'success' => false,
                'message' => 'Skill not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $skill
        ]);
    }

    /**
     * Create a new skill (Admin only)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100|unique:skills',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $skill = Skill::create([
            'name' => $request->name,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Skill created successfully',
            'data' => $skill
        ], 201);
    }

    /**
     * Update a skill (Admin only)
     */
    public function update(Request $request, $id)
    {
        $skill = Skill::find($id);

        if (!$skill) {
            return response()->json([
                'success' => false,
                'message' => 'Skill not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:100|unique:skills,name,' . $id,
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $skill->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Skill updated successfully',
            'data' => $skill
        ]);
    }

    /**
     * Delete a skill (Admin only)
     */
    public function destroy($id)
    {
        $skill = Skill::find($id);

        if (!$skill) {
            return response()->json([
                'success' => false,
                'message' => 'Skill not found'
            ], 404);
        }

        $skill->delete();

        return response()->json([
            'success' => true,
            'message' => 'Skill deleted successfully'
        ]);
    }

    /**
     * Get all jobs with this skill
     */
    public function jobs($id)
    {
        $skill = Skill::find($id);

        if (!$skill) {
            return response()->json([
                'success' => false,
                'message' => 'Skill not found'
            ], 404);
        }

        $jobs = $skill->jobs()->published()->with(['company.user:id,role', 'category', 'jobType'])->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get popular skills
     */
    public function popular()
    {
        $skills = Skill::withCount('jobs')
            ->orderBy('jobs_count', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $skills
        ]);
    }
}
