<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;  // ✅ ADD THIS - Missing import!
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        if (!Setting::flag('enable_registration', true)) {
            return response()->json([
                'success' => false,
                'message' => 'Registration is closed at the moment'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',
            'role' => 'required|in:seeker,employer',
            'company_name' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($request->role === 'employer' && !Setting::flag('allow_employer_registration', true)) {
            return response()->json([
                'success' => false,
                'message' => 'Employers cannot register at the moment'
            ], 403);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'phone' => $request->phone,
            'role' => $request->role,
            'status' => 'active',
        ]);

        // If employer, create company profile
        if ($request->role === 'employer') {
            $status = Setting::newCompanyStatus();
            $user->company()->create([
                'name' => $request->company_name ?? $request->name . "'s Company",
                'status' => $status,
            ]);
            Notification::toAdmins(
                'ក្រុមហ៊ុនថ្មី',
                $status === 'approved'
                    ? "{$user->name} បានចុះឈ្មោះ ហើយក្រុមហ៊ុនត្រូវបានអនុម័តដោយស្វ័យប្រវត្តិ"
                    : "{$user->name} បានចុះឈ្មោះ ហើយកំពុងរង់ចាំការអនុម័តក្រុមហ៊ុន",
                'company'
            );
        }

        $token = $user->createToken(AccountController::deviceName($request))->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'User registered successfully',
            'data' => [
                'user' => $user,
                'token' => $token,
                'token_type' => 'Bearer',
            ]
        ], 201);
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid login credentials'
            ], 401);
        }

        $user = User::where('email', $request->email)->first();

        // Check if user is active
        if ($user->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Your account is ' . $user->status
            ], 403);
        }

        // The website shows the company logo as the picture of an employer
        if ($user->role === 'employer') {
            $user->load('company');
        }

        $token = $user->createToken(AccountController::deviceName($request))->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'user' => $user,
                'token' => $token,
                'token_type' => 'Bearer',
                'role' => $user->role,
            ]
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    /**
     * Get authenticated user
     */
    public function user(Request $request)
    {
        $user = $request->user();

        // Load relationships based on role
        if ($user->role === 'employer') {
            $user->load('company');
        } else if ($user->role === 'seeker') {
            $user->load(['resumes', 'skills', 'applications']);
        }

        return response()->json([
            'success' => true,
            'data' => $user
        ]);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect'
            ], 422);
        }

        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully'
        ]);
    }

    /** Signs this person out everywhere except here */
    public function logoutOthers(Request $request)
    {
        $count = $request->user()->tokens()->whereKeyNot($request->user()->currentAccessToken()->getKey())->delete();

        return response()->json([
            'success' => true,
            'message' => 'Signed out on other devices',
            'data' => ['count' => $count]
        ]);
    }

    /**
     * Send password reset link
     */
    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $status = Password::sendResetLink(
            $request->only('email')
        );

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json([
                'success' => true,
                'message' => 'Password reset link sent to your email'
            ]);
        }

        if ($status === Password::RESET_THROTTLED) {
            return response()->json([
                'success' => false,
                'message' => 'Please wait before requesting another reset link'
            ], 429);
        }

        return response()->json([
            'success' => false,
            'message' => 'Unable to send reset link'
        ], 500);
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'token' => 'required|string',
            'email' => 'required|email|exists:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->password = Hash::make($password);
                $user->save();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully'
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Invalid token or email'
        ], 400);
    }

    /**
     * Verify email
     */
    public function verifyEmail(Request $request, $id, $hash)
    {
        $user = User::findOrFail($id);

        if (!hash_equals($hash, sha1($user->email))) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid verification link'
            ], 400);
        }

        if ($user->hasVerifiedEmail()) {
            return response()->json([
                'success' => true,
                'message' => 'Email already verified'
            ]);
        }

        $user->markEmailAsVerified();

        return response()->json([
            'success' => true,
            'message' => 'Email verified successfully'
        ]);
    }

    /**
     * Resend verification email
     */
    public function resendVerification(Request $request)
    {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return response()->json([
                'success' => true,
                'message' => 'Email already verified'
            ]);
        }

        $user->sendEmailVerificationNotification();

        return response()->json([
            'success' => true,
            'message' => 'Verification link sent'
        ]);
    }

    // ================================================================
    // ✅ PROFILE METHODS
    // ================================================================

    /**
     * Get user profile with all related data
     */
    public function profile(Request $request)
    {
        $user = $request->user();

        // Load relationships based on role
        if ($user->role === 'employer') {
            $user->load('company');
        } else if ($user->role === 'seeker') {
            $user->load(['resumes', 'educations', 'experiences', 'skills']);
        }

        return response()->json([
            'success' => true,
            'data' => $user
        ]);
    }

    /**
     * Update user profile - FIXED: Removed max:10000 from avatar
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'avatar' => 'nullable|string', // ✅ Removed max limit for base64
            'headline' => 'nullable|string|max:120',
            'about' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // ✅ Only update fields that are present in the request
        $updateData = [];
        if ($request->has('name') && $request->name !== null) {
            $updateData['name'] = $request->name;
        }
        // An empty phone or picture removes it
        if ($request->has('phone')) {
            $updateData['phone'] = $request->phone;
        }
        if ($request->has('avatar')) {
            $updateData['avatar'] = $request->avatar;
        }
        $updateData += $request->only(['headline', 'about']);

        // Only update if there's data to update
        if (!empty($updateData)) {
            $user->update($updateData);
        }

        // Reload user with relationships
        $user = User::with($user->role === 'employer'
            ? ['company']
            : ['resumes', 'educations', 'experiences', 'skills'])->find($user->id);
        // ✅ Add avatar URL for frontend
        if ($user->avatar) {
            $user->avatar_url = $user->avatar;
        }
        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $user
        ]);
    }
}
