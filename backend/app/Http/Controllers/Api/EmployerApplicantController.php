<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\Request;

/** One applicant of the signed-in employer's own company */
class EmployerApplicantController extends Controller
{
    /** The CV details that the list leaves out */
    public function show(Request $request, $id)
    {
        $user = $this->application($request, $id)->user()->with([
            'experiences' => fn ($query) => $query->latest('start_date'),
            'educations' => fn ($query) => $query->latest('start_date'),
            'skills:id,name',
        ])->first();

        return response()->json(['success' => true, 'data' => $user?->only(['headline', 'about', 'experiences', 'educations', 'skills'])]);
    }

    /** The company's private note and star */
    public function note(Request $request, $id)
    {
        $data = $request->validate(['employer_note' => 'sometimes|nullable|string|max:2000', 'starred' => 'sometimes|boolean']);
        $application = $this->application($request, $id);
        $application->update($data);

        return response()->json(['success' => true, 'data' => $application->only(['employer_note', 'starred'])]);
    }

    private function application(Request $request, $id): Application
    {
        $companyId = $request->user()->company?->id;

        return Application::whereHas('job', fn ($job) => $job->where('company_id', $companyId))->findOrFail($id);
    }
}
