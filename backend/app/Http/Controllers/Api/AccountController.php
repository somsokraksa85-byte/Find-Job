<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

/** Settings of the signed-in person: notifications and devices */
class AccountController extends Controller
{
    /** Every kind of notification that can be switched off, with true = on */
    public function notifications(Request $request)
    {
        $muted = $request->user()->muted_notifications ?? [];

        return response()->json([
            'success' => true,
            'data' => collect(Notification::OPTIONAL)->mapWithKeys(fn ($type) => [$type => !in_array($type, $muted)]),
        ]);
    }

    /** Only the kinds that are sent change */
    public function updateNotifications(Request $request)
    {
        $values = $request->validate(array_fill_keys(Notification::OPTIONAL, 'sometimes|boolean'));
        $user = $request->user();
        $muted = $user->muted_notifications ?? [];
        foreach ($values as $type => $on) {
            $muted = array_diff($muted, [$type]);
            if (!$on) {
                $muted[] = $type;
            }
        }
        $user->update(['muted_notifications' => array_values($muted)]);

        return $this->notifications($request);
    }

    /** Where this person is signed in, this device first */
    public function devices(Request $request)
    {
        $current = $request->user()->currentAccessToken();
        // People who signed in before devices had names
        if ($current->name === 'auth_token') {
            $current->update(['name' => self::deviceName($request)]);
        }

        $devices = $request->user()->tokens()->get()->map(fn ($token) => [
            'id' => $token->id,
            'name' => $token->name === 'auth_token' ? null : $token->name,
            'current' => $token->id === $current->id,
            'last_used_at' => $token->last_used_at ?? $token->created_at,
        ]);

        return response()->json([
            'success' => true,
            'data' => $devices->sortByDesc(fn ($device) => [$device['current'], $device['last_used_at']])->values(),
        ]);
    }

    public function signOutDevice(Request $request, $id)
    {
        $request->user()->tokens()->findOrFail($id)->delete();

        return response()->json(['success' => true, 'message' => 'Signed out']);
    }

    /** The browser's own description, which the website turns into "Chrome, Windows" */
    public static function deviceName(Request $request): string
    {
        return mb_substr(mb_scrub($request->userAgent() ?: 'unknown'), 0, 250);
    }
}
