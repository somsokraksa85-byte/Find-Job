<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        // Check if user is authenticated
        if (!$request->user()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Please login first.'
            ], 401);
        }

        // Check if user has required role
        $userRole = $request->user()->role;

        // Allow if user role matches any of the required roles
        if (!in_array($userRole, $roles)) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied. You do not have permission to access this resource. Your role: ' . $userRole . ', Required: ' . implode(', ', $roles)
            ], 403);
        }

        return $next($request);
    }
}
