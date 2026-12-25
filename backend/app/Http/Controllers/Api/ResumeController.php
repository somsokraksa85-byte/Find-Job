<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resume;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ResumeController extends Controller
{
    /**
     * Get all resumes for the authenticated user
     */
    public function index(Request $request)
    {
        $resumes = $request->user()->resumes()->withCount('applications')->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $resumes
        ]);
    }

    /**
     * Get a single resume
     */
    public function show(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $resume
        ]);
    }

    /**
     * Create a new resume
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'summary' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['title', 'summary', 'phone', 'email', 'address']);

        // Handle file upload
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $filename = time() . '_' . Str::random(8) . '_' . Str::slug($request->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('resumes', $filename, 'public');
            $data['file'] = $path;
        }

        // The first CV is the one to send, until another is chosen
        $data['is_default'] = !$request->user()->resumes()->where('is_default', true)->exists();
        $resume = $request->user()->resumes()->create($data);

        return response()->json([
            'success' => true,
            'message' => 'Resume created successfully',
            'data' => $resume
        ], 201);
    }

    /**
     * Update a resume
     */
    public function update(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'summary' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['title', 'summary', 'phone', 'email', 'address']);

        // Handle file upload
        if ($request->hasFile('file')) {
            // Delete old file
            if ($resume->file) {
                Storage::disk('public')->delete($resume->file);
            }

            $file = $request->file('file');
            $filename = time() . '_' . Str::random(8) . '_' . Str::slug($request->title ?? $resume->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('resumes', $filename, 'public');
            $data['file'] = $path;
        }

        $resume->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Resume updated successfully',
            'data' => $resume
        ]);
    }

    /**
     * Delete a resume
     */
    public function destroy(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        // Delete file
        if ($resume->file) {
            Storage::disk('public')->delete($resume->file);
        }

        $resume->delete();
        if ($resume->is_default) {
            $request->user()->resumes()->latest()->first()?->update(['is_default' => true]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Resume deleted successfully'
        ]);
    }

    /**
     * Download resume file
     */
    public function download(Request $request, $id)
    {
        $user = $request->user();
        $resume = $user ? $user->resumes()->find($id) : null;

        if (!$resume && $user) {
            if ($user->role === 'admin') {
                $resume = Resume::find($id);
            } elseif ($user->role === 'employer') {
                $hasApp = \App\Models\Application::where('resume_id', $id)
                    ->whereHas('job', function ($q) use ($user) {
                        $companyId = $user->company ? $user->company->id : 0;
                        $q->where('company_id', $companyId);
                    })->exists();

                if ($hasApp) {
                    $resume = Resume::find($id);
                }
            }
        }

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        if (!$resume->file) {
            return response()->json([
                'success' => false,
                'message' => 'Resume has no file attached'
            ], 404);
        }

        if (!Storage::disk('public')->exists($resume->file)) {
            return response()->json([
                'success' => false,
                'message' => 'File not found on server'
            ], 404);
        }

        $extension = pathinfo($resume->file, PATHINFO_EXTENSION) ?: 'pdf';
        $downloadName = Str::slug($resume->title ?: 'resume') . '.' . $extension;

        return Storage::disk('public')->download($resume->file, $downloadName);
    }

    /** Opens a CV in the browser. The link is only given to people who may read this CV. */
    public function file(Request $request, $id)
    {
        abort_unless($request->hasValidSignature(false), 403);
        $file = Resume::findOrFail($id)->file;
        abort_unless($file && Storage::disk('public')->exists($file), 404);

        return Storage::disk('public')->response($file, null, [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    /**
     * Set resume as default
     */
    public function setDefault(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        // Remove default from all other resumes
        $request->user()->resumes()->update(['is_default' => false]);

        // Set this as default
        $resume->is_default = true;
        $resume->save();

        return response()->json([
            'success' => true,
            'message' => 'Default resume set successfully',
            'data' => $resume
        ]);
    }
}
