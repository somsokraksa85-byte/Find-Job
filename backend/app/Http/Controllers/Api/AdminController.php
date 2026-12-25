<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Review;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private function ok($data = null, string $message = '', int $code = 200)
    {
        return response()->json(['success' => true, 'message' => $message, 'data' => $data], $code);
    }

    private function fail(string $message, int $code = 400)
    {
        return response()->json(['success' => false, 'message' => $message], $code);
    }

    // ================= Settings =================

    /** Settings every visitor may see */
    public function publicSettings()
    {
        return $this->ok(Setting::publicValues());
    }

    public function updateSettings(Request $request)
    {
        $data = $request->validate([
            'site_name' => 'sometimes|required|string|max:60',
            'site_description' => 'sometimes|nullable|string|max:300',
            'contact_email' => 'sometimes|required|email|max:255',
            'contact_phone' => 'sometimes|nullable|string|max:30',
            'address' => 'sometimes|nullable|string|max:255',
            'facebook_url' => 'sometimes|nullable|url:http,https|max:255',
            'telegram_url' => 'sometimes|nullable|url:http,https|max:255',
            'linkedin_url' => 'sometimes|nullable|url:http,https|max:255',
            'instagram_url' => 'sometimes|nullable|url:http,https|max:255',
            'announcement_enabled' => 'sometimes|required|boolean',
            'announcement_text' => 'sometimes|nullable|required_if:announcement_enabled,true|string|max:120',
            // A page of this website (/jobs) or a full address
            'announcement_link' => ['sometimes', 'nullable', 'string', 'max:255', 'regex:~^(/(?!/)|https?://)\S*$~i'],
            'jobs_per_page' => 'sometimes|required|integer|min:3|max:60',
            'featured_jobs_limit' => 'sometimes|required|integer|min:1|max:24',
            'enable_registration' => 'sometimes|required|boolean',
            'allow_employer_registration' => 'sometimes|required|boolean',
            'auto_approve_companies' => 'sometimes|required|boolean',
            'allow_reviews' => 'sometimes|required|boolean',
            'maintenance_mode' => 'sometimes|required|boolean',
            'maintenance_message' => 'sometimes|nullable|string|max:200',
        ], [
            'required' => 'សូមបំពេញប្រអប់នេះ',
            'required_if' => 'សូមសរសេរសេចក្តីប្រកាស មុនពេលបើកវា',
            'email' => 'អ៊ីមែលមិនត្រឹមត្រូវ',
            'url' => 'តំណត្រូវចាប់ផ្តើមដោយ https://',
            'regex' => 'តំណត្រូវចាប់ផ្តើមដោយ / ឬ https://',
            'integer' => 'សូមបញ្ចូលលេខ',
            'min' => 'យ៉ាងតិច :min',
            'max' => 'យ៉ាងច្រើន :max',
        ]);

        foreach ($data as $key => $value) {
            if (in_array($key, Setting::FLAGS)) {
                $value = filter_var($value, FILTER_VALIDATE_BOOLEAN) ? 'true' : 'false';
            }
            Setting::setValue($key, (string) $value);
        }

        return $this->ok(Setting::publicValues(), 'Settings updated successfully');
    }

    /** How the server is set up, and things to fix before going online */
    public function system(Request $request)
    {
        $database = DB::connection();
        $opcache = function_exists('opcache_get_status') ? @opcache_get_status(false) : false;
        $files = collect(Storage::disk('public')->getDriver()->listContents('', true)->filter(fn ($item) => $item->isFile())->toArray());

        return $this->ok([
            'php' => PHP_VERSION,
            'laravel' => app()->version(),
            'opcache' => (bool) ($opcache['opcache_enabled'] ?? false),
            'database' => [
                'driver' => $database->getDriverName(),
                'version' => $database->getPdo()->getAttribute(\PDO::ATTR_SERVER_VERSION),
                'size' => $database->getDriverName() === 'pgsql'
                    ? (int) $database->scalar('select pg_database_size(current_database())')
                    : null,
            ],
            'files' => ['count' => $files->count(), 'size' => $files->sum(fn ($file) => $file->fileSize())],
            'sends_email' => !in_array(config('mail.default'), ['log', 'array']),
            'debug' => (bool) config('app.debug'),
            'sample_password' => Hash::check('password123', $request->user()->password),
        ]);
    }

    // ================= Users =================

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users',
            'phone' => 'nullable|string|max:20',
            'role' => 'required|in:admin,employer,seeker',
            'password' => 'required|string|min:8',
        ]);
        $user = User::create($data + ['status' => 'active']);
        $this->ensureCompany($user);

        return $this->ok($user, 'User created successfully', 201);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return $this->fail('User not found', 404);
        }

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone' => 'nullable|string|max:20',
            'role' => 'sometimes|required|in:admin,employer,seeker',
            'password' => 'nullable|string|min:8',
        ]);
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $isSelf = $user->id === $request->user()->id;
        if ($isSelf && isset($data['role']) && $data['role'] !== $user->role) {
            return $this->fail('You cannot change your own role');
        }

        $mustLogInAgain = !$isSelf
            && (isset($data['password']) || (isset($data['role']) && $data['role'] !== $user->role));
        $user->update($data);
        $this->ensureCompany($user);
        if ($mustLogInAgain) {
            $user->tokens()->delete();
        }

        return $this->ok($user, 'User updated successfully');
    }

    public function updateUserStatus(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return $this->fail('User not found', 404);
        }
        if ($user->id === $request->user()->id) {
            return $this->fail('You cannot change your own status');
        }

        $user->status = $request->validate(['status' => 'required|in:active,inactive,suspended'])['status'];
        $user->save();
        if ($user->status !== 'active') {
            // Log the person out everywhere, right now
            $user->tokens()->delete();
        }

        return $this->ok($user, 'User status updated');
    }

    private function ensureCompany(User $user): void
    {
        if ($user->role === 'employer' && !$user->company()->exists()) {
            $user->company()->create(['name' => $user->name . "'s Company", 'status' => Setting::newCompanyStatus()]);
        }
    }

    // ================= Applications =================

    public function applications()
    {
        return $this->ok(
            Application::with(['user', 'job', 'job.company', 'resume'])->latest('applied_at')->get()
        );
    }

    public function destroyApplication($id)
    {
        $application = Application::find($id);
        if (!$application) {
            return $this->fail('Application not found', 404);
        }
        $application->delete();

        return $this->ok(null, 'Application deleted');
    }

    // ================= Reviews =================

    /** All reviews, including the hidden (rejected) ones */
    public function reviews()
    {
        return $this->ok(Review::with(['user', 'company'])->latest()->get());
    }

    public function destroyReview($id)
    {
        $review = Review::find($id);
        if (!$review) {
            return $this->fail('Review not found', 404);
        }
        $review->delete();

        return $this->ok(null, 'Review deleted');
    }
}
