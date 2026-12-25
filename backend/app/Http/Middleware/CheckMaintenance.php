<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;

/** While maintenance mode is on, only admins can use the API */
class CheckMaintenance
{
    private const ALWAYS_OPEN = ['api/settings/public', 'api/auth/login', 'api/auth/logout', 'api/auth/user'];

    public function handle(Request $request, Closure $next)
    {
        if (
            !$request->is(...self::ALWAYS_OPEN)
            && Setting::flag('maintenance_mode', false)
            && $request->user('sanctum')?->role !== 'admin'
        ) {
            return response()->json([
                'success' => false,
                'message' => 'The website is under maintenance. Please come back soon.',
            ], 503);
        }

        return $next($request);
    }
}
