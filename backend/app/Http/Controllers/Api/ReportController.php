<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReportController extends Controller
{
    /**
     * Get all reports
     * Admin only
     */
    public function index(Request $request)
    {
        $query = Report::with([
                'user',
                'job',
                'company'
            ])
            ->orderBy('created_at', 'desc');

        if ($request->has('page')) {
            $reports = $query->paginate($request->get('per_page', 15));
        } else {
            $reports = $query->get();
        }

        return response()->json([
            'success' => true,
            'data' => $reports
        ]);
    }

    /**
     * Get a single report
     * Admin only
     */
    public function show($id)
    {
        $report = Report::with([
            'user',
            'job',
            'company'
        ])->find($id);

        if (!$report) {
            return response()->json([
                'success' => false,
                'message' => 'Report not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $report
        ]);
    }

    /**
     * Create a report
     * Authenticated users
     */
    public function store(Request $request)
    {
        $user = $request->user();

        // Support both job_id/company_id and polymorphic reportable_type/reportable_id
        if (!$request->filled('job_id') && strtolower((string)$request->input('reportable_type')) === 'job') {
            $request->merge(['job_id' => $request->input('reportable_id')]);
        }
        if (!$request->filled('company_id') && strtolower((string)$request->input('reportable_type')) === 'company') {
            $request->merge(['company_id' => $request->input('reportable_id')]);
        }
        if (!$request->filled('description') && $request->filled('details')) {
            $request->merge(['description' => $request->input('details')]);
        }

        /*
        |--------------------------------------------------------------------------
        | Validate request
        |--------------------------------------------------------------------------
        */

        $validator = Validator::make(
            $request->all(),
            [
                'job_id' => [
                    'nullable',
                    'integer',
                    'exists:jobs,id'
                ],

                'company_id' => [
                    'nullable',
                    'integer',
                    'exists:companies,id'
                ],

                'reason' => [
                    'required',
                    'string',
                    'max:255'
                ],

                'description' => [
                    'nullable',
                    'string'
                ],
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Validation failed
        |--------------------------------------------------------------------------
        */

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Require job OR company
        |--------------------------------------------------------------------------
        */

        if (
            !$request->filled('job_id') &&
            !$request->filled('company_id')
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Please specify either a job or a company to report',
                'errors' => [
                    'target' => [
                        'Either job_id or company_id is required.'
                    ]
                ]
            ], 400);
        }

        /*
        |--------------------------------------------------------------------------
        | Check duplicate report
        |--------------------------------------------------------------------------
        |
        | If reporting a job:
        |   Same user + same job = duplicate
        |
        | If reporting a company:
        |   Same user + same company = duplicate
        |
        */

        $existingQuery = Report::where(
            'user_id',
            $user->id
        );

        if ($request->filled('job_id')) {
            $existingQuery->where(
                'job_id',
                $request->job_id
            );
        }

        if ($request->filled('company_id')) {
            $existingQuery->where(
                'company_id',
                $request->company_id
            );
        }

        $existing = $existingQuery->first();

        /*
        |--------------------------------------------------------------------------
        | Duplicate report
        |--------------------------------------------------------------------------
        */

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already reported this'
            ], 400);
        }

        /*
        |--------------------------------------------------------------------------
        | Create report
        |--------------------------------------------------------------------------
        */

        $report = Report::create([
            'user_id' => $user->id,

            'job_id' => $request->filled('job_id')
                ? $request->job_id
                : null,

            'company_id' => $request->filled('company_id')
                ? $request->company_id
                : null,

            'reason' => $request->reason,

            'description' => $request->description,

            'status' => 'pending',
        ]);

        Notification::toAdmins('របាយការណ៍ថ្មី', "{$user->name} បានរាយការណ៍៖ {$request->reason}", 'report');

        /*
        |--------------------------------------------------------------------------
        | Return success
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'success' => true,
            'message' => 'Report submitted successfully',

            'data' => $report->load([
                'user',
                'job',
                'company'
            ])
        ], 201);
    }

    /**
     * Update report status
     * Admin only
     */
    public function updateStatus(
        Request $request,
        $id
    ) {
        $report = Report::find($id);

        /*
        |--------------------------------------------------------------------------
        | Report not found
        |--------------------------------------------------------------------------
        */

        if (!$report) {
            return response()->json([
                'success' => false,
                'message' => 'Report not found'
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Validate status
        |--------------------------------------------------------------------------
        */

        $validator = Validator::make(
            $request->all(),
            [
                'status' => [
                    'required',
                    'in:pending,investigating,resolved,dismissed'
                ],
            ]
        );

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Update status
        |--------------------------------------------------------------------------
        */

        $report->status = $request->status;
        $report->save();

        return response()->json([
            'success' => true,
            'message' => 'Report status updated successfully',
            'data' => $report
        ]);
    }

    /**
     * Delete a report
     * Admin only
     */
    public function destroy($id)
    {
        $report = Report::find($id);

        if (!$report) {
            return response()->json([
                'success' => false,
                'message' => 'Report not found'
            ], 404);
        }

        $report->delete();

        return response()->json([
            'success' => true,
            'message' => 'Report deleted successfully'
        ]);
    }

    /**
     * Get report statistics
     * Admin only
     */
    public function stats()
    {
        $stats = [
            'total' => Report::count(),

            'pending' => Report::where(
                'status',
                'pending'
            )->count(),

            'investigating' => Report::where(
                'status',
                'investigating'
            )->count(),

            'resolved' => Report::where(
                'status',
                'resolved'
            )->count(),

            'dismissed' => Report::where(
                'status',
                'dismissed'
            )->count(),

            'job_reports' => Report::whereNotNull(
                'job_id'
            )->count(),

            'company_reports' => Report::whereNotNull(
                'company_id'
            )->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}

