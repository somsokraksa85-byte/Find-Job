<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Category;
use App\Models\Company;
use App\Models\Job;
use App\Models\Message;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role, 'status' => 'active']);
    }

    private function employer(string $companyStatus = 'approved'): User
    {
        $user = $this->user('employer');
        $user->company()->create(['name' => 'Co ' . $user->id, 'status' => $companyStatus]);

        return $user->fresh();
    }

    private function job(User $employer, array $attributes = []): Job
    {
        return Job::create($attributes + [
            'company_id' => $employer->company->id,
            'category_id' => Category::first()->id,
            'job_type_id' => 1,
            'title' => 'Developer',
            'description' => 'Work',
            'location' => 'Phnom Penh',
            'deadline' => now()->addMonth()->toDateString(),
            'status' => 'published',
        ]);
    }

    public function test_fixed_paths_are_not_swallowed_by_id_routes(): void
    {
        foreach (['jobs/statuses', 'jobs/salary-types', 'jobs/experience-levels', 'jobs/stats', 'jobs/featured',
            'jobs/latest', 'companies/industries', 'companies/search?q=a', 'categories/paginate', 'skills/popular'] as $path) {
            $this->getJson("/api/$path")->assertOk();
        }
        Sanctum::actingAs($this->user('seeker'));
        $this->getJson('/api/companies/followed')->assertOk();
    }

    public function test_every_parameterless_get_route_works_for_its_role(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $users = ['admin' => $this->user('admin'), 'employer' => $employer, 'seeker' => $this->user('seeker')];
        $users['seeker']->savedJobs()->attach($job->id);
        $checked = 0;
        foreach (app('router')->getRoutes() as $route) {
            if (!in_array('GET', $route->methods()) || !str_starts_with($route->uri(), 'api/') || str_contains($route->uri(), '{')) {
                continue;
            }
            $role = 'seeker';
            foreach ($route->gatherMiddleware() as $middleware) {
                if (is_string($middleware) && str_starts_with($middleware, 'role:')) {
                    $role = substr($middleware, 5);
                }
            }
            Sanctum::actingAs($users[$role]);
            $response = $this->getJson('/' . $route->uri());
            $this->assertSame(200, $response->status(), $route->uri() . ': ' . substr($response->getContent(), 0, 300));
            $checked++;
        }
        $this->assertGreaterThan(40, $checked);
    }

    public function test_login_errors_and_guest_access(): void
    {
        $this->postJson('/api/auth/login', ['email' => 'admin@jobportal.com', 'password' => 'password123'])->assertOk();
        $this->postJson('/api/auth/login', ['email' => 'admin@jobportal.com', 'password' => 'nope'])->assertUnauthorized();
    }

    public function test_guest_without_json_header_gets_401(): void
    {
        $this->get('/api/auth/user', ['Accept' => 'application/json'])->assertUnauthorized();
        $this->get('/api/auth/user', ['Accept' => 'text/html'])->assertStatus(401);
    }

    public function test_password_reset_flow(): void
    {
        Notification::fake();
        $user = $this->user('seeker');
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();
        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function ($n) use ($user, &$token) {
            $token = $n->token;
            $this->assertStringContainsString('/reset-password/' . $token . '?email=', $n->toMail($user)->actionUrl);

            return true;
        });
        $this->postJson('/api/auth/reset-password', ['token' => $token, 'email' => $user->email,
            'password' => 'newpassword', 'password_confirmation' => 'newpassword'])->assertOk();
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'newpassword'])->assertOk();
    }

    public function test_employer_cannot_approve_own_company(): void
    {
        $employer = $this->employer('pending');
        Sanctum::actingAs($employer);
        $this->putJson('/api/employer/company', ['name' => 'Renamed', 'status' => 'approved'])->assertOk();
        $this->putJson('/api/companies/' . $employer->company->id, ['status' => 'approved'])->assertOk();
        $this->assertDatabaseHas('companies', ['id' => $employer->company->id, 'name' => 'Renamed', 'status' => 'pending']);
        $this->postJson('/api/employer/jobs', [])->assertForbidden();
    }

    public function test_employer_job_lifecycle(): void
    {
        $employer = $this->employer();
        Sanctum::actingAs($employer);
        $id = $this->postJson('/api/jobs', ['title' => 'Dev', 'description' => 'd', 'category_id' => Category::first()->id,
            'job_type_id' => null, 'location' => 'PP', 'deadline' => now()->addWeek()->toDateString(), 'skills' => [1, 2]])
            ->assertCreated()->json('data.id');
        $this->putJson("/api/jobs/$id", ['title' => 'Dev 2', 'job_type_id' => null, 'salary_type' => null, 'is_featured' => true])->assertOk();
        $this->assertDatabaseHas('jobs', ['id' => $id, 'title' => 'Dev 2', 'job_type_id' => 1, 'is_featured' => false]);
        $this->getJson("/api/employer/jobs/$id")->assertOk()->assertJsonCount(2, 'data.skills');
        $this->getJson('/api/employer/jobs')->assertOk()->assertJsonPath('data.0.applications_count', 0);
        $this->deleteJson("/api/jobs/$id")->assertOk();
    }

    public function test_employer_cannot_touch_other_companies_applications(): void
    {
        $application = Application::create(['job_id' => $this->job($this->employer())->id, 'user_id' => $this->user('seeker')->id, 'status' => 'pending', 'applied_at' => now()]);
        Sanctum::actingAs($this->employer());
        $this->putJson("/api/employer/applications/{$application->id}/status", ['status' => 'rejected'])->assertNotFound();
        $this->assertSame('pending', $application->fresh()->status);
    }

    public function test_job_stays_open_on_its_deadline_day(): void
    {
        $job = $this->job($this->employer(), ['deadline' => Job::today()]);
        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.data.0.id', $job->id);
    }

    public function test_company_page_hides_drafts_and_search_hides_unapproved(): void
    {
        $employer = $this->employer();
        $this->job($employer, ['status' => 'draft']);
        $this->getJson('/api/companies/' . $employer->company->id)->assertOk()->assertJsonCount(0, 'data.jobs');
        $this->employer('pending')->company->update(['description' => 'secretword']);
        $this->getJson('/api/companies/search?q=secretword')->assertOk()->assertJsonCount(0, 'data.data');
    }

    public function test_seeker_flow(): void
    {
        Storage::fake('public');
        $job = $this->job($this->employer());
        $seeker = $this->user('seeker');
        Sanctum::actingAs($seeker);

        $this->postJson('/api/seeker/resumes', ['title' => 'No file'])->assertCreated();
        $resume = $this->post('/api/seeker/resumes', ['title' => 'CV', 'file' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf')], ['Accept' => 'application/json'])
            ->assertCreated()->json('data.id');
        $this->get("/api/seeker/resumes/$resume/download")->assertOk();
        $this->postJson('/api/applications', ['job_id' => $job->id, 'resume_id' => $resume])->assertCreated();
        $this->postJson('/api/applications', ['job_id' => $job->id, 'resume_id' => $resume])->assertStatus(400);

        $this->postJson('/api/saved-jobs', ['job_id' => $job->id])->assertCreated();
        $this->getJson('/api/saved-jobs')->assertOk()->assertJsonPath('data.data.0.id', $job->id);

        $skill = $this->postJson('/api/seeker/skills', ['name' => 'Laravel', 'level' => 'expert'])->assertOk()->json('data.id');
        $this->deleteJson("/api/seeker/skills/$skill")->assertOk();

        $edu = $this->postJson('/api/seeker/educations', ['school' => '', 'institution' => 'ETEC', 'degree' => 'BSc', 'start_date' => '2020-01-01'])
            ->assertCreated()->assertJsonPath('data.school', 'ETEC')->json('data.id');
        $this->putJson("/api/seeker/educations/$edu", ['degree' => 'MSc'])->assertOk();

        $exp = $this->postJson('/api/seeker/experiences', ['company' => 'ETEC', 'position' => 'Dev', 'start_date' => '2025-01-01', 'end_date' => '', 'is_current' => 1])
            ->assertCreated()->json('data.id');
        $this->putJson("/api/seeker/experiences/$exp", ['position' => 'Lead', 'is_current' => false])->assertOk()->assertJsonPath('data.position', 'Lead');

        $this->postJson('/api/auth/change-password', ['current_password' => 'wrong', 'new_password' => 'abcdefgh', 'new_password_confirmation' => 'abcdefgh'])->assertStatus(422);
    }

    public function test_admin_job_and_company_flow(): void
    {
        Sanctum::actingAs($this->user('admin'));
        $company = $this->postJson('/api/admin/companies', ['name' => 'Client', 'email' => 'c@example.com'])->assertCreated()->json('data.id');
        $job = $this->postJson('/api/admin/jobs', ['company_id' => $company, 'title' => 'T', 'description' => 'D', 'salary_type' => 'hourly',
            'category_id' => Category::first()->id, 'location' => 'PP', 'deadline' => now()->addWeek()->toDateString()])->assertCreated()->json('data.id');
        $this->assertDatabaseHas('jobs', ['id' => $job, 'salary_type' => 'hourly']);
        $this->putJson("/api/admin/jobs/$job", ['title' => 'T2', 'job_type_id' => null])->assertOk();
        $this->putJson('/api/admin/users/' . $this->user('seeker')->id . '/status', ['status' => 'bogus'])->assertStatus(422);
        $this->postJson('/api/contacts', ['name' => 'a', 'email' => 'a@example.com', 'subject' => 's', 'message' => 'm'])->assertCreated();
    }

    public function test_seeker_can_message_employer_and_apply_without_cv(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $seeker = $this->user('seeker');
        Sanctum::actingAs($seeker);
        $this->getJson("/api/jobs/{$job->id}")->assertOk()->assertJsonPath('data.company.user_id', $employer->id);
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hi'])->assertCreated();
        $this->getJson('/api/messages/chat-users')->assertOk()
            ->assertJsonPath('data.0.id', $employer->id)
            ->assertJsonPath('data.0.company_name', $employer->company->name)
            ->assertJsonMissingPath('data.0.company');
        $this->postJson('/api/applications', ['job_id' => $job->id, 'resume_id' => null])->assertCreated();

        $otherResume = $this->user('seeker')->resumes()->create(['title' => 'Not yours']);
        $second = $this->job($employer);
        $this->postJson('/api/applications', ['job_id' => $second->id, 'resume_id' => $otherResume->id])->assertNotFound();

        Sanctum::actingAs($employer);
        $this->getJson('/api/messages/unread/count')->assertOk()->assertJsonPath('data.count', 1);
    }

    public function test_visitors_never_get_the_owners_email_or_phone(): void
    {
        $employer = $this->employer();
        $employer->update(['email' => 'private@owner.test', 'phone' => '012999888']);
        $job = $this->job($employer);
        $id = $employer->company->id;

        $pages = ['companies', 'companies/featured', 'companies/search?q=Co', "companies/{$id}", 'companies/slug/Co', "companies/{$id}/jobs",
            'jobs', 'jobs/featured', 'jobs/latest', "jobs/{$job->id}", "jobs/slug/{$job->slug}", "jobs/{$job->id}/similar",
            "categories/{$job->category_id}/jobs", 'job-types/1/jobs'];
        foreach ($pages as $page) {
            $text = $this->getJson("/api/{$page}")->assertOk()->getContent();
            $this->assertStringNotContainsString('private@owner.test', $text, $page);
            $this->assertStringNotContainsString('012999888', $text, $page);
        }
    }

    public function test_cv_opens_only_with_its_signed_link_and_pictures_are_public(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->user('seeker'));
        $cv = $this->postJson('/api/seeker/resumes', ['title' => 'My CV', 'file' => UploadedFile::fake()->create('cv.pdf', 20, 'application/pdf')])->assertCreated()->json('data');
        $this->get($cv['file_url'])->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->get("/api/resumes/{$cv['id']}/file")->assertForbidden();
        $this->get('/storage/' . $cv['file'])->assertNotFound();
        $this->get("/api/seeker/resumes/{$cv['id']}/download")->assertOk()->assertDownload('my-cv.pdf');

        Storage::disk('public')->put('companies/logos/a.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
        $this->get('/storage/companies/logos/a.svg')->assertOk()->assertHeader('Content-Type', 'image/svg+xml');
        $this->get('/storage/companies/logos/none.png')->assertNotFound();
        $this->get('/storage/companies/logos/..%2f..%2fresumes%2fx.pdf')->assertNotFound();
    }

    public function test_admin_lists_include_counts(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        Application::create(['job_id' => $job->id, 'user_id' => $this->user('seeker')->id, 'status' => 'pending', 'applied_at' => now()]);
        Sanctum::actingAs($this->user('admin'));
        $this->getJson('/api/admin/jobs')->assertOk()->assertJsonPath('data.0.applications_count', 1);
        $this->getJson('/api/admin/companies')->assertOk()->assertJsonPath('data.0.jobs_count', 1);
    }

    public function test_admin_settings_take_effect(): void
    {
        $admin = $this->user('admin');
        $register = ['name' => 'New', 'email' => 'n@example.com', 'password' => 'password123', 'password_confirmation' => 'password123', 'role' => 'seeker'];
        $this->getJson('/api/settings/public')->assertOk()->assertJsonPath('data.maintenance_mode', false);

        Sanctum::actingAs($admin);
        $this->putJson('/api/admin/settings', ['contact_email' => 'bad'])->assertStatus(422);
        $this->putJson('/api/admin/settings', ['enable_registration' => false, 'jobs_per_page' => 5, 'site_name' => 'X'])
            ->assertOk()->assertJsonPath('data.enable_registration', false);
        $this->postJson('/api/auth/register', $register)->assertForbidden();
        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.per_page', 5);

        $this->putJson('/api/admin/settings', ['enable_registration' => true, 'maintenance_mode' => true])->assertOk();
        $this->getJson('/api/jobs')->assertOk();
        Sanctum::actingAs($this->user('seeker'));
        $this->getJson('/api/jobs')->assertStatus(503);
        $this->getJson('/api/settings/public')->assertOk()->assertJsonPath('data.maintenance_mode', true);
        $this->putJson('/api/admin/settings', ['maintenance_mode' => false])->assertStatus(503);

        // Seeding again keeps what the admin saved
        $this->seed(\Database\Seeders\SettingsSeeder::class);
        $this->assertDatabaseHas('settings', ['key' => 'site_name', 'value' => 'X']);
    }

    public function test_admin_user_list_has_company_logos_and_deleting_removes_files(): void
    {
        Storage::fake('public');
        Storage::fake('local');
        $employer = $this->employer();
        $employer->company->update(['logo' => 'companies/logos/a.png']);
        $seeker = $this->user('seeker');
        Storage::disk('public')->put('resumes/cv.pdf', 'x');
        $seeker->resumes()->create(['title' => 'CV', 'file' => 'resumes/cv.pdf']);
        Storage::put('chat/a.png', 'x');
        Message::forceCreate(['sender_id' => $employer->id, 'receiver_id' => $seeker->id, 'message' => '', 'file_path' => 'chat/a.png']);

        Sanctum::actingAs($this->user('admin'));
        $list = collect($this->getJson('/api/admin/users')->assertOk()->json('data'))->keyBy('id');
        $this->assertStringEndsWith('/storage/companies/logos/a.png', $list[$employer->id]['company']['logo_url']);
        $this->assertArrayNotHasKey('company', $list[$seeker->id]);

        $this->deleteJson("/api/admin/users/{$seeker->id}")->assertOk();
        Storage::disk('public')->assertMissing('resumes/cv.pdf');
        Storage::assertMissing('chat/a.png');
    }

    public function test_admin_manages_users(): void
    {
        $admin = $this->user('admin');
        $seeker = $this->user('seeker');
        $token = $seeker->createToken('t')->plainTextToken;
        Sanctum::actingAs($admin);

        $id = $this->postJson('/api/admin/users', ['name' => 'Boss', 'email' => 'boss@example.com', 'role' => 'employer', 'password' => 'password123'])
            ->assertCreated()->json('data.id');
        $this->assertDatabaseHas('companies', ['user_id' => $id, 'status' => 'pending']);
        $this->putJson("/api/admin/users/$id", ['name' => 'Boss 2', 'password' => 'changed-pass'])->assertOk();
        $this->assertTrue(\Illuminate\Support\Facades\Hash::check('changed-pass', User::find($id)->password));
        $this->putJson("/api/admin/users/$id", ['email' => $seeker->email])->assertStatus(422);

        $this->putJson("/api/admin/users/{$admin->id}", ['role' => 'seeker'])->assertStatus(400);
        $this->putJson("/api/admin/users/{$admin->id}/status", ['status' => 'suspended'])->assertStatus(400);
        $this->putJson("/api/admin/users/{$seeker->id}/status", ['status' => 'suspended'])->assertOk();
        $this->assertSame(0, $seeker->tokens()->count());
        $this->assertNotEmpty($token);
    }

    public function test_admin_manages_applications_reviews_and_employer_jobs(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $seeker = $this->user('seeker');
        $application = Application::create(['job_id' => $job->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        Sanctum::actingAs($seeker);
        $review = $this->postJson('/api/reviews', ['company_id' => $employer->company->id, 'rating' => 1, 'comment' => 'bad words'])
            ->assertCreated()->json('data.id');

        $admin = $this->user('admin');
        Sanctum::actingAs($admin);
        $this->putJson("/api/admin/applications/{$application->id}/status", ['status' => 'shortlisted'])->assertOk();
        $this->assertDatabaseHas('notifications', ['user_id' => $seeker->id, 'title' => 'ស្ថានភាពពាក្យសុំ']);
        $this->putJson("/api/reviews/$review/reject")->assertOk();
        $this->getJson('/api/admin/reviews')->assertOk()->assertJsonPath('data.0.status', 'rejected');
        $this->putJson("/api/admin/jobs/{$job->id}", ['title' => 'Fixed title', 'company_id' => $job->company_id])->assertOk();
        $this->assertSame('Fixed title', $job->fresh()->title);
        $other = $this->employer();
        $this->putJson("/api/admin/jobs/{$job->id}", ['company_id' => $other->company->id])->assertForbidden();

        // The writer cannot bring a hidden review back
        Sanctum::actingAs($seeker);
        $this->postJson('/api/reviews', ['company_id' => $employer->company->id, 'rating' => 2, 'comment' => 'again'])->assertOk();
        $this->assertDatabaseHas('reviews', ['id' => $review, 'status' => 'rejected', 'comment' => 'again']);
        foreach (['admin/reviews', 'admin/applications', 'contacts'] as $path) {
            $this->getJson("/api/$path")->assertForbidden();
        }

        Sanctum::actingAs($admin);
        $this->deleteJson("/api/admin/reviews/$review")->assertOk();
        $this->deleteJson("/api/admin/applications/{$application->id}")->assertOk();
    }

    public function test_live_endpoint_reports_new_events(): void
    {
        $admin = $this->user('admin');
        $employer = $this->employer();
        $job = $this->job($employer);
        $this->postJson('/api/auth/register', ['name' => 'Boss', 'email' => 'b@example.com', 'password' => 'password123', 'password_confirmation' => 'password123', 'role' => 'employer'])->assertCreated();
        $this->postJson('/api/contacts', ['name' => 'V', 'email' => 'v@example.com', 'subject' => 'Hi', 'message' => 'm'])->assertCreated();
        $this->getJson('/api/notifications/live')->assertUnauthorized();

        $seeker = $this->user('seeker');
        Sanctum::actingAs($seeker);
        $this->postJson('/api/applications', ['job_id' => $job->id])->assertCreated();
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hello boss'])->assertCreated();
        $this->postJson('/api/reports', ['job_id' => $job->id, 'reason' => 'Other'])->assertCreated();

        Sanctum::actingAs($employer);
        $this->getJson('/api/notifications/live')->assertOk()
            ->assertJsonPath('data.unread', 2)
            ->assertJsonPath('data.notifications.0.type', 'message')
            ->assertJsonPath('data.counts.applications', 1)
            ->assertJsonPath('data.counts.messages', 1)
            ->assertJsonMissingPath('data.counts.companies');

        // Every admin is told, not only the first one
        Sanctum::actingAs($admin);
        $this->getJson('/api/notifications/live')->assertOk()
            ->assertJsonPath('data.unread', 3)
            ->assertJsonPath('data.counts.companies', 1)
            ->assertJsonPath('data.counts.contacts', 1)
            ->assertJsonPath('data.counts.reports', 1);
    }

    public function test_admin_overview(): void
    {
        $employer = $this->employer();
        $this->employer('pending');
        $job = $this->job($employer);
        $this->job($employer, ['deadline' => now()->addDays(3)->toDateString()]);
        $this->job($employer, ['status' => 'draft']);
        // 23:30 UTC is already the next morning in Cambodia
        $this->travelTo(now()->setTime(23, 30));
        foreach ([now(), now()->subDays(10)] as $date) {
            Application::create(['job_id' => $job->id, 'user_id' => $this->user('seeker')->id, 'status' => 'pending', 'applied_at' => $date]);
        }

        Sanctum::actingAs($employer);
        $this->getJson('/api/admin/overview')->assertForbidden();

        Sanctum::actingAs($this->user('admin'));
        $this->getJson('/api/admin/overview?days=5')->assertStatus(422);
        $this->getJson('/api/admin/overview?days=7')->assertOk()
            ->assertJsonCount(7, 'data.series')
            ->assertJsonPath('data.series.6.date', now()->addDay()->toDateString())
            ->assertJsonPath('data.series.6.applications', 1)
            ->assertJsonPath('data.totals.applications', ['total' => 2, 'new' => 1, 'before' => 1])
            ->assertJsonPath('data.open_jobs', 2)
            ->assertJsonPath('data.todo.companies', 1)
            ->assertJsonPath('data.todo.expiring_jobs', 1)
            ->assertJsonCount(1, 'data.pending_companies')
            ->assertJsonPath('data.application_statuses.pending', 2)
            ->assertJsonPath('data.categories.0.jobs_count', 2)
            ->assertJsonPath('data.top_companies.0.applications_count', 2)
            ->assertJsonPath('data.top_companies.0.jobs_count', 2)
            ->assertJsonCount(3, 'data.recent.jobs');
    }

    public function test_jobs_close_on_their_own_and_by_switch(): void
    {
        // 18:00 UTC on the 10th is already the 11th in Cambodia
        $this->travelTo(\Carbon\Carbon::parse('2027-03-10 18:00', 'UTC'));
        $employer = $this->employer();
        $old = $this->job($employer, ['title' => 'Old', 'deadline' => '2027-03-10']);
        $last = $this->job($employer, ['title' => 'Last day', 'deadline' => '2027-03-11']);
        $this->getJson('/api/jobs')->assertJsonPath('data.total', 1);

        Sanctum::actingAs($employer);
        $this->getJson('/api/employer/jobs')->assertOk();
        $this->assertSame('expired', $old->fresh()->status);
        $this->assertSame('published', $last->fresh()->status);

        // Closing before the last day hides the job and stops applications
        $this->putJson("/api/jobs/{$last->id}/status", ['status' => 'closed'])->assertOk();
        $this->getJson("/api/jobs/{$last->id}")->assertNotFound();
        Sanctum::actingAs($this->user('seeker'));
        $this->postJson('/api/applications', ['job_id' => $last->id])->assertNotFound();
        $this->putJson("/api/admin/jobs/{$last->id}/status", ['status' => 'published'])->assertForbidden();

        // An expired job needs a new last day before it opens again
        Sanctum::actingAs($employer);
        $this->putJson("/api/jobs/{$old->id}/status", ['status' => 'published'])->assertStatus(422);
        $this->putJson("/api/jobs/{$old->id}/status", ['status' => 'published', 'deadline' => '2027-03-10'])->assertStatus(422);
        $this->putJson("/api/jobs/{$old->id}/status", ['status' => 'published', 'deadline' => '2027-04-01'])->assertOk();
        $this->getJson("/api/jobs/{$old->id}")->assertOk();

        Sanctum::actingAs($this->employer());
        $this->putJson("/api/jobs/{$old->id}/status", ['status' => 'closed'])->assertNotFound();
        Sanctum::actingAs($this->user('admin'));
        $this->putJson("/api/admin/jobs/{$old->id}/status", ['status' => 'closed'])->assertOk();
        $this->assertSame('closed', $old->fresh()->status);
    }

    public function test_turning_a_company_off_hides_its_jobs_until_it_is_on_again(): void
    {
        $employer = $this->employer();
        $company = $employer->company;
        $job = $this->job($employer, ['is_featured' => true]);
        $draft = $this->job($employer, ['status' => 'draft']);
        $other = $this->job($this->employer());
        $seeker = $this->user('seeker');
        $seeker->savedJobs()->attach($job->id);
        $admin = $this->user('admin');
        $lists = ['/api/jobs' => 'data.data', '/api/jobs/featured' => 'data', '/api/jobs/latest' => 'data',
            "/api/jobs/{$other->id}/similar" => 'data', "/api/jobs/company/{$company->id}" => 'data.data',
            "/api/companies/{$company->id}/jobs" => 'data.data', "/api/categories/{$job->category_id}/jobs" => 'data',
            '/api/job-types/1/jobs' => 'data', '/api/saved-jobs' => 'data.data'];

        foreach (['suspended' => false, 'approved' => true, 'rejected' => false, 'pending' => false] as $status => $shown) {
            Sanctum::actingAs($admin);
            $this->putJson("/api/admin/companies/{$company->id}/status", ['status' => $status])->assertOk();
            // Admins still see every job, and the jobs keep their own status
            $this->assertCount(3, $this->getJson('/api/admin/jobs')->assertOk()->json('data'));
            $this->assertSame(['published', 'draft'], [$job->fresh()->status, $draft->fresh()->status]);

            Sanctum::actingAs($seeker);
            foreach ($lists as $url => $key) {
                $ids = array_column($this->getJson($url)->assertOk()->json($key), 'id');
                $this->assertSame($shown, in_array($job->id, $ids), "$status $url");
                $this->assertNotContains($draft->id, $ids, $url);
            }
            $code = $shown ? 200 : 404;
            foreach (["jobs/{$job->id}", "jobs/slug/{$job->slug}", "companies/{$company->id}", "companies/slug/{$company->name}"] as $path) {
                $this->getJson("/api/$path")->assertStatus($code);
            }
            $this->getJson('/api/jobs/stats')->assertJsonPath('data.total_jobs', $shown ? 2 : 1);
            if (!$shown) {
                $this->postJson('/api/applications', ['job_id' => $job->id])->assertNotFound();
            }
        }
    }

    public function test_admin_settings_for_employers_reviews_and_links(): void
    {
        $admin = $this->user('admin');
        $register = fn ($email) => ['name' => 'New', 'email' => $email, 'password' => 'password123', 'password_confirmation' => 'password123', 'role' => 'employer'];
        $save = function (array $values) use ($admin) {
            Sanctum::actingAs($admin);

            return $this->putJson('/api/admin/settings', $values);
        };

        foreach ([['facebook_url' => 'javascript:alert(1)'], ['announcement_link' => 'javascript:alert(1)'], ['announcement_link' => '//evil.test'],
            ['announcement_enabled' => true, 'announcement_text' => ''], ['maintenance_message' => str_repeat('a', 201)]] as $bad) {
            $save($bad)->assertStatus(422);
        }
        $save(['announcement_enabled' => true, 'announcement_text' => 'Hi', 'announcement_link' => '/jobs', 'facebook_url' => ''])->assertOk()
            ->assertJsonPath('data.announcement_enabled', true)->assertJsonPath('data.announcement_link', '/jobs')->assertJsonPath('data.facebook_url', '');

        $this->postJson('/api/auth/register', $register('a@example.com'))->assertCreated();
        $this->assertSame('pending', User::firstWhere('email', 'a@example.com')->company->status);
        $save(['auto_approve_companies' => true])->assertOk();
        $this->postJson('/api/auth/register', $register('b@example.com'))->assertCreated();
        $this->assertSame('approved', User::firstWhere('email', 'b@example.com')->company->status);
        $save(['allow_employer_registration' => false])->assertOk();
        $this->postJson('/api/auth/register', $register('c@example.com'))->assertForbidden();
        $this->postJson('/api/auth/register', ['role' => 'seeker'] + $register('d@example.com'))->assertCreated();

        $save(['allow_reviews' => false])->assertOk();
        Sanctum::actingAs($this->user('seeker'));
        $this->postJson('/api/reviews', ['company_id' => $this->employer()->company->id, 'rating' => 5, 'comment' => 'ok'])->assertForbidden();
        $this->getJson('/api/admin/system')->assertForbidden();
        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/system')->assertOk()->assertJsonPath('data.database.driver', 'sqlite')->assertJsonPath('data.sample_password', false);
    }

    public function test_account_can_be_cleared_and_signed_out_elsewhere(): void
    {
        $user = $this->user('admin');
        $user->update(['phone' => '012', 'avatar' => 'data:image/png;base64,x']);
        $other = $user->createToken('other')->plainTextToken;
        $here = $user->createToken('here')->plainTextToken;

        $this->withToken($here)->putJson('/api/auth/profile', ['name' => 'Boss'])->assertOk()->assertJsonPath('data.phone', '012');
        $this->withToken($here)->putJson('/api/auth/profile', ['phone' => '', 'avatar' => ''])->assertOk()
            ->assertJsonPath('data.phone', null)->assertJsonPath('data.avatar', null);
        $this->withToken($here)->postJson('/api/auth/logout-others')->assertOk()->assertJsonPath('data.count', 1);
        $this->app['auth']->forgetGuards();
        $this->withToken($here)->getJson('/api/auth/user')->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withToken($other)->getJson('/api/auth/user')->assertUnauthorized();
    }

    public function test_employer_overview_shows_only_their_own_company(): void
    {
        $employer = $this->employer('suspended');
        $job = $this->job($employer);
        $this->job($employer, ['status' => 'draft']);
        $this->job($employer, ['deadline' => now()->addDays(3)->toDateString()]);
        $otherJob = $this->job($this->employer());
        $seeker = $this->user('seeker');
        foreach ([$job, $otherJob] as $item) {
            Application::create(['job_id' => $item->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        }
        $employer->company->followers()->attach($seeker->id);
        foreach ([[5, 'approved'], [1, 'rejected']] as [$rating, $status]) {
            \App\Models\Review::create(['company_id' => $employer->company->id, 'user_id' => $this->user('seeker')->id,
                'rating' => $rating, 'comment' => 'ok', 'status' => $status]);
        }

        Sanctum::actingAs($seeker);
        $this->getJson('/api/employer/overview')->assertForbidden();

        Sanctum::actingAs($employer);
        $this->getJson('/api/employer/overview?days=5')->assertStatus(422);
        $this->getJson('/api/employer/overview?days=7')->assertOk()
            ->assertJsonCount(7, 'data.series')
            ->assertJsonPath('data.totals.applications', ['total' => 1, 'new' => 1, 'before' => 0])
            ->assertJsonPath('data.totals.jobs.total', 3)
            ->assertJsonPath('data.totals.followers.new', 1)
            ->assertJsonPath('data.totals.reviews.total', 1)
            ->assertJsonPath('data.open_jobs', 2)
            ->assertJsonPath('data.todo', ['applications' => 1, 'messages' => 0, 'expiring_jobs' => 1, 'drafts' => 1])
            ->assertJsonPath('data.application_statuses.pending', 1)
            ->assertJsonCount(1, 'data.applicants')
            ->assertJsonPath('data.applicants.0.job.id', $job->id)
            ->assertJsonPath('data.top_jobs.0.id', $job->id)
            ->assertJsonPath('data.company.status', 'suspended')
            ->assertJsonCount(9, 'data.company.missing')
            ->assertJsonPath('data.rating', 5)
            ->assertJsonCount(1, 'data.reviews');

        // Someone without a company sees an empty page, not an error
        Sanctum::actingAs($this->user('employer'));
        $this->getJson('/api/employer/overview')->assertOk()
            ->assertJsonPath('data.company', null)->assertJsonPath('data.totals.jobs.total', 0);
    }

    public function test_conversation_tells_who_the_partner_is_and_about_which_job(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $seeker = $this->user('seeker');
        $stranger = $this->user('seeker');

        Sanctum::actingAs($seeker);
        $this->getJson("/api/messages/conversation/{$employer->id}")->assertOk()
            ->assertJsonPath('partner.company_name', $employer->company->name)
            ->assertJsonPath('partner.company_id', $employer->company->id)
            ->assertJsonMissingPath('partner.email')
            ->assertJsonPath('application', null);
        $this->getJson("/api/messages/conversation/{$stranger->id}")->assertOk()->assertJsonPath('partner', null);
        Application::create(['job_id' => $job->id, 'user_id' => $seeker->id, 'status' => 'interview', 'applied_at' => now()]);
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hi'])->assertCreated()
            ->assertJsonMissingPath('data.receiver');
        $this->getJson('/api/messages/chat-users')->assertJsonPath('data.0.last_message_mine', true);

        Sanctum::actingAs($employer);
        $this->getJson('/api/messages/chat-users')->assertJsonPath('data.0.last_message_mine', false)->assertJsonPath('data.0.unread_count', 1);
        $this->getJson("/api/messages/conversation/{$seeker->id}")->assertOk()
            ->assertJsonPath('partner.name', $seeker->name)
            ->assertJsonPath('application.status', 'interview')
            ->assertJsonPath('application.job.title', $job->title)
            ->assertJsonPath('data.0.read_at', null);
        $this->getJson('/api/messages/unread/count')->assertJsonPath('data.count', 0);
        $this->getJson("/api/messages/conversation/{$stranger->id}")->assertOk()
            ->assertJsonPath('partner', null)->assertJsonPath('application', null);
    }

    public function test_chat_replies_files_reactions_edits_and_pins(): void
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $employer = $this->employer();
        $seeker = $this->user('seeker');
        $other = $this->employer();

        Sanctum::actingAs($seeker);
        $first = $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hi'])->assertCreated()->json('data.id');
        $foreign = $this->postJson('/api/messages', ['receiver_id' => $other->id, 'message' => 'Hey'])->json('data.id');
        $this->postJson('/api/messages', ['receiver_id' => $employer->id])->assertUnprocessable();
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'x', 'reply_to_id' => $foreign])->assertUnprocessable();
        $this->post('/api/messages', ['receiver_id' => $employer->id, 'file' => \Illuminate\Http\UploadedFile::fake()->create('a.html', 5, 'text/html')], ['Accept' => 'application/json'])->assertUnprocessable();
        $photo = $this->post('/api/messages', ['receiver_id' => $employer->id, 'reply_to_id' => $first, 'file' => \Illuminate\Http\UploadedFile::fake()->image('me.png', 60, 40)])
            ->assertCreated()->assertJsonPath('data.file.image', true)->assertJsonPath('data.file.width', 60)
            ->assertJsonPath('data.reply_to.message', 'Hi')->assertJsonMissingPath('data.file_path')->json('data');
        $this->get($photo['file']['url'])->assertOk()->assertHeader('content-type', 'image/png');
        $this->get($photo['file']['url'] . '&download=1')->assertDownload('me.png');
        $this->get("/api/messages/{$photo['id']}/file")->assertForbidden();

        $this->putJson("/api/messages/$first", ['message' => 'Hello'])->assertOk()->assertJsonPath('data.message', 'Hello');
        $this->putJson("/api/messages/$first", ['message' => ''])->assertUnprocessable();
        $this->postJson('/api/messages/typing', ['receiver_id' => $employer->id])->assertOk();
        $this->putJson("/api/messages/chats/{$employer->id}/pin", ['pinned' => true])->assertOk();
        $this->getJson('/api/messages/chat-users')->assertJsonPath('data.0.id', $employer->id)->assertJsonPath('data.0.pinned', true)
            ->assertJsonPath('data.0.last_message', 'រូបភាព')->assertJsonPath('data.1.pinned', false);
        $this->putJson("/api/messages/chats/{$this->user('seeker')->id}/pin", ['pinned' => true])->assertNotFound();

        Sanctum::actingAs($employer->fresh());
        $this->putJson("/api/messages/$first", ['message' => 'Mine now'])->assertNotFound();
        $this->putJson("/api/messages/$first/reaction", ['emoji' => 'bad'])->assertUnprocessable();
        $this->putJson("/api/messages/$first/reaction", ['emoji' => '👍'])->assertOk()->assertJsonPath("data.reactions.{$employer->id}", '👍');
        $this->putJson("/api/messages/$foreign/reaction", ['emoji' => '👍'])->assertNotFound();
        $this->getJson("/api/messages/conversation/{$seeker->id}")->assertJsonPath('partner.typing', true)->assertJsonPath('data.0.reactions', [$employer->id => '👍']);
        $this->putJson("/api/messages/$first/reaction", ['emoji' => '👍'])->assertJsonPath('data.reactions', null);

        Sanctum::actingAs($seeker);
        $this->deleteJson("/api/messages/{$photo['id']}")->assertOk();
        $this->assertSame([], \Illuminate\Support\Facades\Storage::disk('local')->allFiles('chat'));
        Message::whereKey($first)->update(['created_at' => now()->subDays(3)]);
        $this->putJson("/api/messages/$first", ['message' => 'Late'])->assertUnprocessable();
    }

    public function test_employer_changes_and_removes_company_images(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');
        $employer = $this->employer();
        $url = "/api/companies/{$employer->company->id}";
        Sanctum::actingAs($employer);
        $this->post("$url/logo", ['logo' => \Illuminate\Http\UploadedFile::fake()->image('a.png', 50, 50)])->assertOk();
        $this->post("$url/cover", ['cover_image' => \Illuminate\Http\UploadedFile::fake()->image('b.jpg', 160, 50)])->assertOk();
        $cover = $employer->company->fresh()->cover_image;
        \Illuminate\Support\Facades\Storage::disk('public')->assertExists($cover);

        Sanctum::actingAs($this->employer());
        $this->deleteJson("$url/cover")->assertNotFound();
        Sanctum::actingAs($employer);
        $this->deleteJson("$url/name")->assertNotFound();
        $this->deleteJson("$url/cover")->assertOk()->assertJsonPath('data.cover_image_url', null);
        \Illuminate\Support\Facades\Storage::disk('public')->assertMissing($cover);
        $this->assertNotNull($employer->company->fresh()->logo);
    }

    public function test_switched_off_notifications_are_not_sent(): void
    {
        $employer = $this->employer();
        $seeker = $this->user('seeker');
        Sanctum::actingAs($employer);
        $this->getJson('/api/auth/notifications')->assertOk()->assertJsonPath('data.message', true)->assertJsonPath('data.review', true);
        $this->putJson('/api/auth/notifications', ['message' => 'maybe'])->assertUnprocessable();
        $this->putJson('/api/auth/notifications', ['message' => false])->assertOk()
            ->assertJsonPath('data.message', false)->assertJsonPath('data.application', true);

        Sanctum::actingAs($seeker);
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hi'])->assertCreated();
        $this->assertSame(0, $employer->notifications()->count());
        Sanctum::actingAs($employer->fresh());
        // The message itself still arrives
        $this->getJson('/api/notifications/live')->assertJsonPath('data.counts.messages', 1)->assertJsonPath('data.unread', 0);
        $this->putJson('/api/auth/notifications', ['message' => true, 'review' => false])->assertOk()
            ->assertJsonPath('data.message', true)->assertJsonPath('data.review', false);
        Sanctum::actingAs($seeker);
        $this->postJson('/api/messages', ['receiver_id' => $employer->id, 'message' => 'Hi'])->assertCreated();
        $this->assertSame(1, $employer->notifications()->count());
    }

    public function test_devices_are_listed_and_signed_out_one_by_one(): void
    {
        $user = $this->employer();
        $user->update(['password' => 'password123']);
        $login = fn ($agent) => $this->withHeader('User-Agent', $agent)
            ->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'password123'])->assertOk()->json('data.token');
        $phone = $login('Phone');
        $here = $login('Laptop');
        session()->flush(); // the test client keeps the login session, the real API has none
        $strange = $this->user('seeker')->createToken('x')->accessToken->id;
        $this->app['auth']->forgetGuards();

        $devices = $this->withToken($here)->getJson('/api/auth/devices')->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Laptop')->assertJsonPath('data.0.current', true)
            ->assertJsonPath('data.1.name', 'Phone')->assertJsonPath('data.1.current', false)->json('data');
        $this->deleteJson("/api/auth/devices/$strange")->assertNotFound();
        $this->deleteJson("/api/auth/devices/{$devices[1]['id']}")->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withToken($phone)->getJson('/api/auth/user')->assertUnauthorized();
        $this->app['auth']->forgetGuards();
        $this->withToken($here)->getJson('/api/auth/user')->assertOk();
    }

    public function test_company_answers_and_reports_its_reviews(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $seeker = $this->user('seeker');
        $admin = $this->user('admin');
        $make = fn ($user, $rating, $status) => \App\Models\Review::create(['company_id' => $employer->company->id,
            'user_id' => $user->id, 'rating' => $rating, 'comment' => 'text', 'status' => $status]);
        $review = $make($seeker, 2, 'approved');
        $hidden = $make($this->user('seeker'), 1, 'rejected');
        Application::create(['job_id' => $job->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        $url = "/api/employer/reviews/{$review->id}";

        Sanctum::actingAs($this->employer());
        $this->getJson('/api/employer/reviews')->assertOk()->assertJsonCount(0, 'data.reviews');
        $this->putJson("$url/reply", ['reply' => 'x'])->assertNotFound();
        $this->postJson("$url/report", ['reason' => 'x'])->assertNotFound();

        Sanctum::actingAs($employer);
        $this->getJson('/api/employer/reviews')->assertOk()->assertJsonCount(1, 'data.reviews')
            ->assertJsonPath('data.reviews.0.applied', true)->assertJsonPath('data.reviews.0.reported_at', null)
            ->assertJsonMissingPath('data.reviews.0.user.email');
        $this->putJson("/api/employer/reviews/{$hidden->id}/reply", ['reply' => 'x'])->assertNotFound();
        $this->putJson("$url/reply", ['reply' => str_repeat('a', 1001)])->assertUnprocessable();
        $this->putJson("$url/reply", ['reply' => 'Thank you'])->assertOk()->assertJsonPath('data.reply', 'Thank you');
        $this->putJson("$url/reply", ['reply' => 'Thank you!'])->assertOk();
        $this->assertSame(1, $seeker->notifications()->count());
        $this->postJson("$url/report", [])->assertUnprocessable();
        $this->postJson("$url/report", ['reason' => 'spam'])->assertOk();
        $this->postJson("$url/report", ['reason' => 'spam'])->assertStatus(400);
        $this->assertDatabaseCount('reports', 1);
        $this->assertSame(1, $admin->notifications()->where('type', 'report')->count());

        $this->getJson("/api/reviews/company/{$employer->company->id}")->assertJsonPath('data.reviews.data.0.reply', 'Thank you!')
            ->assertJsonMissingPath('data.reviews.data.0.user.email')->assertJsonMissingPath('data.reviews.data.0.reported_at');
        $this->putJson("$url/reply", ['reply' => ''])->assertOk()->assertJsonPath('data.reply', null)->assertJsonPath('data.replied_at', null);
    }

    public function test_employer_manages_an_applicant(): void
    {
        $employer = $this->employer();
        $seeker = $this->user('seeker');
        $seeker->experiences()->create(['company_name' => 'ABC', 'position' => 'Cook', 'start_date' => '2024-01-01']);
        $app = Application::create(['job_id' => $this->job($employer)->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        $url = "/api/employer/applications/{$app->id}";

        Sanctum::actingAs($this->employer());
        $this->getJson("$url/profile")->assertNotFound();
        $this->putJson("$url/note", ['starred' => true])->assertNotFound();

        Sanctum::actingAs($employer);
        $this->getJson("$url/profile")->assertOk()->assertJsonPath('data.experiences.0.position', 'Cook')->assertJsonMissingPath('data.email');
        $this->putJson("$url/note", ['employer_note' => 'Good', 'starred' => true])->assertOk();
        $this->putJson("$url/note", ['starred' => false])->assertOk()->assertJsonPath('data.employer_note', 'Good');
        $this->getJson('/api/employer/applications')->assertOk()->assertJsonPath('data.0.employer_note', 'Good')->assertJsonPath('data.0.starred', false);
        $this->putJson("$url/status", ['status' => 'pending'])->assertOk();
        $this->assertSame(0, $seeker->notifications()->count());

        $day = now()->addDays(3)->format('Y-m-d');
        $id = $this->postJson('/api/interviews', ['application_id' => $app->id, 'scheduled_at' => "{$day}T02:00:00.000Z", 'location' => 'Office'])
            ->assertCreated()->json('data.id');
        // 2 o'clock UTC is 9 o'clock in Cambodia
        $this->assertStringContainsString('09:00', $seeker->notifications()->latest('id')->first()->message);
        $this->putJson("/api/interviews/$id", ['location' => 'Office'])->assertOk();
        $this->assertSame(1, $seeker->notifications()->count());
        $this->putJson("/api/interviews/$id", ['location' => 'Cafe'])->assertOk();
        $this->assertSame(2, $seeker->notifications()->count());

        Sanctum::actingAs($seeker);
        $this->getJson('/api/applications')->assertOk()->assertJsonPath('data.0.status', 'interview')
            ->assertJsonPath('data.0.interviews.0.location', 'Cafe')->assertJsonMissingPath('data.0.employer_note')->assertJsonMissingPath('data.0.starred');
    }

    public function test_employer_posts_a_job_with_picture_and_correct_dates(): void
    {
        Storage::fake('public');
        $employer = $this->employer();
        Sanctum::actingAs($employer);
        $data = ['title' => 'Dev', 'description' => 'd', 'category_id' => Category::first()->id, 'location' => 'PP',
            'deadline' => Job::today(-1), 'experience_level' => 'mid', 'education' => 'បរិញ្ញាបត្រ'];

        // An open job cannot be over already, a draft can
        $this->postJson('/api/jobs', $data)->assertUnprocessable()->assertJsonValidationErrors('deadline');
        $this->postJson('/api/jobs', ['deadline' => 'nonsense'] + $data)->assertUnprocessable();
        $draft = $this->postJson('/api/jobs', ['status' => 'draft'] + $data)->assertCreated()->json('data.id');
        $this->putJson("/api/jobs/$draft", ['title' => 'Still a draft'])->assertOk();
        $this->putJson("/api/jobs/$draft", ['status' => 'published'])->assertJsonValidationErrors('deadline');
        $this->putJson("/api/jobs/$draft", ['status' => 'published', 'deadline' => Job::today()])->assertOk()
            ->assertJsonPath('data.experience_level', 'mid');

        // Only one side of the pay is fine, the wrong way round is not
        $this->putJson("/api/jobs/$draft", ['salary_min' => null, 'salary_max' => 500])->assertOk();
        $this->putJson("/api/jobs/$draft", ['salary_min' => 600, 'salary_max' => 500])->assertJsonValidationErrors('salary_max');

        $url = "/api/employer/jobs/$draft/image";
        $this->post($url, ['image' => UploadedFile::fake()->image('a.png', 50, 50)])->assertOk();
        $first = Job::find($draft)->image;
        Storage::disk('public')->assertExists($first);
        $this->post($url, ['image' => UploadedFile::fake()->image('b.jpg', 50, 50)])->assertOk();
        Storage::disk('public')->assertMissing($first);
        $this->postJson($url, ['image' => UploadedFile::fake()->create('c.pdf', 10)])->assertUnprocessable();

        Sanctum::actingAs($this->employer());
        $this->deleteJson($url)->assertNotFound();
        $this->postJson($url, ['image' => UploadedFile::fake()->image('d.png')])->assertNotFound();
        Sanctum::actingAs($employer);
        $second = Job::find($draft)->image;
        $this->deleteJson($url)->assertOk()->assertJsonPath('data.image_url', null);
        Storage::disk('public')->assertMissing($second);
    }

    public function test_employer_sees_how_each_job_is_doing(): void
    {
        $employer = $this->employer();
        $job = $this->job($employer);
        $this->job($employer, ['status' => 'draft']);
        $changed = $job->fresh()->updated_at;
        $seeker = $this->user('seeker');
        $seeker->savedJobs()->attach($job->id);
        Application::create(['job_id' => $job->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        Application::create(['job_id' => $job->id, 'user_id' => $this->user('seeker')->id, 'status' => 'interview', 'applied_at' => now()->subMonth()]);

        // A guest twice, then a seeker: two visitors. The number is not public.
        $this->getJson("/api/jobs/$job->id")->assertOk()->assertJsonMissingPath('data.views');
        $this->getJson("/api/jobs/$job->id")->assertOk();
        Sanctum::actingAs($seeker);
        $this->getJson("/api/jobs/$job->id")->assertOk();
        Sanctum::actingAs($this->user('admin'));
        $this->getJson("/api/jobs/$job->id")->assertOk();

        Sanctum::actingAs($employer);
        $this->getJson("/api/jobs/$job->id")->assertOk();
        $this->assertEquals($changed, $job->fresh()->updated_at);
        $mine = collect($this->getJson('/api/employer/jobs')->assertOk()->assertJsonCount(2, 'data')->json('data'))->keyBy('id');
        $this->assertEquals([2, 1, 2, 1], [$mine[$job->id]['views'], $mine[$job->id]['saved_count'],
            $mine[$job->id]['applications_count'], $mine[$job->id]['recent_count']]);
        $this->assertEquals(['pending' => 1, 'interview' => 1], $mine[$job->id]['steps']);
        $this->assertArrayNotHasKey('applications', $mine[$job->id]);
        $this->deleteJson("/api/jobs/$job->id")->assertStatus(400);

        Sanctum::actingAs($this->employer());
        $this->getJson('/api/employer/jobs')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_seeker_fills_a_profile_that_companies_can_read(): void
    {
        Storage::fake('public');
        $employer = $this->employer();
        $job = $this->job($employer);
        $seeker = $this->user('seeker');
        Sanctum::actingAs($seeker);

        $this->putJson('/api/auth/profile', ['headline' => str_repeat('a', 121)])->assertUnprocessable();
        $this->putJson('/api/auth/profile', ['headline' => 'Developer', 'about' => 'I like to learn'])->assertOk()
            ->assertJsonPath('data.headline', 'Developer');
        $this->putJson('/api/auth/profile', ['phone' => '012'])->assertOk()->assertJsonPath('data.about', 'I like to learn');

        $this->postJson('/api/seeker/skills', [])->assertUnprocessable();
        $skill = $this->postJson('/api/seeker/skills', ['name' => 'Laravel', 'level' => 'beginner'])->assertOk()->json('data.id');
        $this->postJson('/api/seeker/skills', ['name' => 'Laravel', 'level' => 'expert'])->assertOk();
        $this->assertDatabaseHas('user_skills', ['user_id' => $seeker->id, 'skill_id' => $skill, 'level' => 'expert']);
        $work = ['company_name' => 'ETEC', 'position' => 'Dev', 'start_date' => '2025-05-01'];
        $this->postJson('/api/seeker/experiences', ['end_date' => '2025-01-01'] + $work)->assertUnprocessable();
        $this->postJson('/api/seeker/experiences', ['end_date' => '2025-05-01'] + $work)->assertCreated();

        // The first CV is the main one. When it goes, the next one takes its place.
        $cv = fn ($title) => $this->post('/api/seeker/resumes', ['title' => $title,
            'file' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf')], ['Accept' => 'application/json'])->assertCreated()->json('data.id');
        [$first, $second] = [$cv('One'), $cv('Two')];
        $this->postJson('/api/applications', ['job_id' => $job->id, 'resume_id' => $first])->assertCreated();
        $list = collect($this->getJson('/api/seeker/resumes')->assertOk()->json('data'))->keyBy('id');
        $this->assertEquals([true, false, 1], [$list[$first]['is_default'], $list[$second]['is_default'], $list[$first]['applications_count']]);
        $this->deleteJson("/api/seeker/resumes/$first")->assertOk();
        $this->getJson('/api/seeker/resumes')->assertJsonPath('data.0.is_default', true);

        $seeker->savedJobs()->attach(collect(range(1, 12))->map(fn () => $this->job($employer)->id));
        $this->getJson('/api/saved-jobs?per_page=200')->assertOk()->assertJsonCount(12, 'data.data');

        Sanctum::actingAs($employer);
        $id = Application::first()->id;
        $this->getJson("/api/employer/applications/$id/profile")->assertOk()->assertJsonPath('data.headline', 'Developer')
            ->assertJsonCount(1, 'data.experiences');
    }

    public function test_job_list_takes_several_choices_and_sorts_missing_pay_last(): void
    {
        $employer = $this->employer();
        $low = $this->job($employer, ['experience_level' => 'entry', 'salary_min' => 200, 'salary_max' => 300]);
        $high = $this->job($employer, ['experience_level' => 'senior', 'salary_min' => 900, 'salary_max' => 1200]);
        $none = $this->job($employer, ['experience_level' => 'mid', 'salary_min' => null, 'salary_max' => null]);
        $none->forceFill(['created_at' => now()->subDays(10)])->save();
        $ids = fn ($query) => array_column($this->getJson("/api/jobs?$query")->assertOk()->json('data.data'), 'id');

        $this->assertEqualsCanonicalizing([$low->id, $high->id], $ids('experience_level=entry,senior'));
        $this->assertSame([$high->id, $low->id, $none->id], $ids('sort_by=salary_min&sort_order=desc'));
        $this->assertSame([$low->id, $high->id, $none->id], $ids('sort_by=salary_min&sort_order=asc'));
        $this->assertEqualsCanonicalizing([$low->id, $high->id], $ids('posted=7'));
        $this->assertCount(3, $ids('category_id=' . $low->category_id . ',99999'));
        $this->assertCount(0, $ids('category_id=abc'));
    }

    public function test_companies_page_searches_filters_sorts_and_follows(): void
    {
        $make = function (array $company, int $jobs = 0, array $ratings = []) {
            $employer = $this->employer();
            $employer->company->update($company);
            for ($i = 0; $i < $jobs; $i++) {
                $this->job($employer);
            }
            foreach ($ratings as $rating => $status) {
                $employer->company->reviews()->create(['user_id' => $this->user('seeker')->id, 'rating' => $rating, 'comment' => 'Text', 'status' => $status]);
            }

            return $employer->company->id;
        };
        $tech = $make(['name' => 'Zebra Tech', 'industry' => 'IT', 'company_size' => '51-200', 'city' => 'Kampot'], 1, [5 => 'approved', 1 => 'rejected']);
        $bank = $make(['name' => 'Alpha Bank', 'industry' => 'Finance', 'company_size' => '11-50', 'province' => 'Kep'], 2, [3 => 'pending']);
        $farm = $make(['name' => 'Farm', 'industry' => 'IT', 'description' => 'We grow rice']);
        $hidden = $make(['name' => 'Hidden', 'industry' => 'Secret', 'status' => 'rejected'], 1);

        $ids = fn (string $query) => collect($this->getJson("/api/companies?{$query}")->assertOk()->json('data.data'))->pluck('id')->intersect([$tech, $bank, $farm, $hidden])->values()->all();
        $this->assertSame([$bank, $tech, $farm], $ids('per_page=100'));
        $this->assertSame([$tech, $bank, $farm], $ids('sort=rating&per_page=100'));
        $this->assertSame([$bank, $farm, $tech], $ids('sort=name&per_page=100'));
        $this->assertSame([$farm], $ids('search=RICE'));
        $this->assertSame([$tech], $ids('location=kampot'));
        $this->assertSame([$bank], $ids('location=Kep'));
        $this->assertSame([$tech, $farm], $ids('industry=IT'));
        $this->assertSame([$bank, $tech], $ids('size=11-50,51-200'));
        $this->assertSame([$tech], $ids('industry=IT,Finance&hiring=1&rating=4'));
        $this->assertSame([$bank, $tech], $ids('rating=3'));
        $this->getJson('/api/companies?search=Zebra')->assertJsonPath('data.data.0.open_jobs_count', 1)
            ->assertJsonPath('data.data.0.reviews_count', 1)->assertJsonPath('data.data.0.average_rating', 5);

        $filters = $this->getJson('/api/companies/filters')->assertOk()->json('data');
        $this->assertContains(['name' => 'IT', 'count' => 2], $filters['industries']);
        $this->assertNotContains('Secret', array_column($filters['industries'], 'name'));

        $this->getJson('/api/companies/followed/ids')->assertUnauthorized();
        Sanctum::actingAs($this->user('seeker'));
        $this->postJson("/api/companies/{$tech}/follow")->assertOk();
        $this->getJson('/api/companies/followed/ids')->assertOk()->assertJsonPath('data', [$tech]);
        $this->assertSame([$tech], $ids('following=1'));
        $this->deleteJson("/api/companies/{$tech}/unfollow")->assertOk();
        $this->assertSame([], $ids('following=1'));
    }

    public function test_turning_off_an_employer_account_hides_the_company(): void
    {
        $employer = $this->employer();
        $company = $employer->company;
        $job = $this->job($employer);
        $admin = $this->user('admin');
        foreach (['suspended' => 0, 'inactive' => 0, 'active' => 1] as $status => $shown) {
            Sanctum::actingAs($admin);
            $this->putJson("/api/admin/users/{$employer->id}/status", ['status' => $status])->assertOk();
            $this->getJson("/api/companies/{$company->id}")->assertStatus($shown ? 200 : 404);
            $this->getJson("/api/jobs/{$job->id}")->assertStatus($shown ? 200 : 404);
            foreach (['companies', 'companies/featured', 'jobs'] as $list) {
                $data = $this->getJson("/api/{$list}?per_page=100")->assertOk()->json('data');
                $ids = array_column($data['data'] ?? $data, 'id');
                $this->assertSame((bool) $shown, in_array($list === 'jobs' ? $job->id : $company->id, $ids), "$status $list");
            }
        }
        $company->followers()->attach($this->user('seeker')->id);
        $this->getJson("/api/companies/{$company->id}")->assertJsonPath('data.followers_count', 1);
    }

    public function test_followers_hear_about_a_new_job_once(): void
    {
        $employer = $this->employer();
        [$fan, $blocked, $other] = [$this->user('seeker'), $this->user('seeker'), $this->user('seeker')];
        $employer->company->followers()->attach([$fan->id, $blocked->id]);
        $blocked->update(['status' => 'suspended']);
        $post = fn (string $status) => $this->postJson('/api/employer/jobs', [
            'title' => 'Designer', 'description' => 'Work', 'location' => 'Kampot', 'category_id' => Category::first()->id,
            'deadline' => now()->addMonth()->toDateString(), 'status' => $status,
        ])->assertCreated()->json('data.id');

        Sanctum::actingAs($employer);
        $id = $post('published');
        $this->assertSame([1, 0, 0], [$fan->notifications()->count(), $blocked->notifications()->count(), $other->notifications()->count()]);
        $this->assertDatabaseHas('notifications', ['user_id' => $fan->id, 'type' => 'job', 'link' => "/jobs/{$id}", 'message' => 'Designer · Kampot']);

        // Changing, closing and opening again is not news
        $this->putJson("/api/employer/jobs/{$id}", ['title' => 'Senior designer'])->assertOk();
        $this->assertSame(1, $fan->notifications()->count());
        Job::find($id)->update(['status' => 'closed']);
        Job::find($id)->update(['status' => 'published']);
        $this->assertSame(1, $fan->notifications()->count());

        // A draft is news when it goes online
        $draft = $post('draft');
        $this->assertSame(1, $fan->notifications()->count());
        $this->putJson("/api/employer/jobs/{$draft}", ['status' => 'published'])->assertOk();
        $this->assertSame(2, $fan->notifications()->count());

        // Nobody hears about the jobs of a hidden company
        $employer->company->update(['status' => 'rejected']);
        $this->job($employer->fresh());
        $this->assertSame(2, $fan->notifications()->count());

        Sanctum::actingAs($fan);
        $this->getJson('/api/notifications/unread')->assertOk()->assertJsonPath('data.0.type', 'job');
    }

    public function test_similar_jobs_show_the_same_kind_of_work_first(): void
    {
        $employer = $this->employer();
        [$first, $second] = Category::take(2)->pluck('id');
        $job = $this->job($employer, ['category_id' => $first]);
        $same = $this->job($employer, ['category_id' => $first]);
        for ($i = 0; $i < 7; $i++) {
            $this->job($employer, ['category_id' => $second]);
        }
        $this->job($employer, ['category_id' => $first, 'status' => 'draft']);

        $ids = array_column($this->getJson("/api/jobs/{$job->id}/similar")->assertOk()->assertJsonCount(6, 'data')->json('data'), 'id');
        $this->assertSame($same->id, $ids[0]);
        $this->assertNotContains($job->id, $ids);
    }

    public function test_sample_companies_are_safe_online(): void
    {
        Storage::fake('public');
        $this->app->detectEnvironment(fn () => 'production');
        $seeder = new \Database\Seeders\SampleCompanySeeder();
        $seeder->run();

        $this->assertSame([5, 25], [Company::count(), Job::count()]);
        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.total', 25);
        $this->postJson('/api/auth/login', ['email' => 'domrey-tech@jobportal.com', 'password' => 'password123'])->assertUnauthorized();

        // The next start brings back a lost logo, but not a deleted job
        Job::first()->delete();
        Storage::disk('public')->delete('companies/logos/domrey-tech.svg');
        $seeder->run();
        $this->assertSame([5, 24], [Company::count(), Job::count()]);
        Storage::disk('public')->assertExists('companies/logos/domrey-tech.svg');

        // Every company has a banner. A lost upload gives it back, one that still exists stays, a removed one stays away
        foreach (Company::all() as $company) {
            Storage::disk('public')->assertExists([$company->logo, $company->cover_image]);
        }
        [$lost, $own, $none] = Company::orderBy('id')->take(3)->get();
        $banner = $lost->cover_image;
        Storage::disk('public')->put('companies/covers/mine.jpg', 'x');
        $lost->update(['cover_image' => 'companies/covers/erased.jpg']);
        $own->update(['cover_image' => 'companies/covers/mine.jpg']);
        $none->update(['cover_image' => null]);
        $seeder->run();
        $this->assertSame([$banner, 'companies/covers/mine.jpg', null],
            [$lost->fresh()->cover_image, $own->fresh()->cover_image, $none->fresh()->cover_image]);
    }

    public function test_admin_password_is_reset_once_online(): void
    {
        $admin = User::where('email', 'admin@jobportal.com')->first();
        $admin->createToken('old device');
        $other = $this->user('seeker');
        $other->createToken('phone');
        $before = $other->fresh()->password;
        $reset = require database_path('migrations/2026_12_25_700000_reset_live_admin_password.php');
        $_SERVER['ADMIN_PASSWORD'] = 'from+the/server=';

        try {
            // On a computer nothing changes
            $reset->up();
            $this->assertSame(1, $admin->tokens()->count());

            $this->app->detectEnvironment(fn () => 'production');
            $reset->up();
        } finally {
            unset($_SERVER['ADMIN_PASSWORD']);
        }

        $this->assertSame([0, 1], [$admin->tokens()->count(), $other->tokens()->count()]);
        $this->assertSame($before, $other->fresh()->password);
        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => 'password123'])->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => 'from+the/server='])->assertOk();
    }

    public function test_admin_login_is_reset_online_after_the_email_changed(): void
    {
        $admin = User::where('email', 'admin@jobportal.com')->first();
        $admin->update(['email' => 'someone@example.com', 'password' => 'forgotten-one']);
        $admin->createToken('old device');
        $other = $this->employer();
        $other->createToken('phone');
        $before = $other->fresh()->only('email', 'password', 'status');
        $_SERVER['ADMIN_PASSWORD'] = 'from+the/server=';

        try {
            $this->app->detectEnvironment(fn () => 'production');
            (require database_path('migrations/2026_12_25_800000_reset_live_admin_login.php'))->up();
        } finally {
            unset($_SERVER['ADMIN_PASSWORD']);
        }

        $this->assertSame([0, 1], [$admin->tokens()->count(), $other->tokens()->count()]);
        $this->assertSame($before, $other->fresh()->only('email', 'password', 'status'));
        $this->postJson('/api/auth/login', ['email' => 'someone@example.com', 'password' => 'forgotten-one'])->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => 'admin@jobportal.com', 'password' => 'from+the/server='])
            ->assertOk()->assertJsonPath('data.role', 'admin');
    }

    public function test_pictures_go_to_cloudinary_and_cvs_do_not(): void
    {
        $account = \App\Support\CloudinaryPictures::account(' CLOUDINARY_URL=cloudinary://123:s3cr-et_X@demo ');
        $this->assertSame(['cloud' => 'demo', 'key' => '123', 'secret' => 's3cr-et_X'], $account);
        $this->assertNull(\App\Support\CloudinaryPictures::account('cloudinary://<your_api_key>:<your_api_secret>@demo'));
        $this->assertNull(\App\Support\CloudinaryPictures::account(''));

        $root = storage_path('framework/testing/cloudinary');
        config(['filesystems.disks.public' => ['driver' => 'cloudinary', 'account' => $account, 'throw' => true,
            'files' => ['driver' => 'local', 'root' => $root]]]);
        Storage::forgetDisk('public');
        $broken = false;
        \Illuminate\Support\Facades\Http::preventStrayRequests();
        \Illuminate\Support\Facades\Http::fake(function ($request) use (&$broken) {
            return $broken
                ? \Illuminate\Support\Facades\Http::response(['error' => ['message' => 'Invalid Signature']], 401)
                : \Illuminate\Support\Facades\Http::response(['result' => 'ok', 'resources' => []]);
        });
        $sent = fn () => \Illuminate\Support\Facades\Http::recorded()->map(fn ($pair) => $pair[0]);

        try {
            $boss = $this->employer();
            $company = $boss->company;
            Sanctum::actingAs($boss);
            $url = "/api/companies/{$company->id}";
            $logo = $this->post("$url/logo", ['logo' => UploadedFile::fake()->image('a.png', 50, 50)])->assertOk()->json('data.logo_url');
            $path = $company->fresh()->logo;
            $this->assertSame("https://res.cloudinary.com/demo/image/upload/orkas/$path", $logo);
            $this->get("/storage/$path")->assertRedirect($logo);

            // The signature is what Cloudinary expects, and the secret is not sent
            $upload = $sent()->first();
            $this->assertSame('https://api.cloudinary.com/v1_1/demo/image/upload', $upload->url());
            $field = collect($upload->data())->pluck('contents', 'name');
            $id = 'orkas/' . substr($path, 0, -4);
            $this->assertSame($id, $field['public_id']);
            $this->assertSame(sha1("invalidate=true&overwrite=true&public_id=$id&timestamp={$field['timestamp']}s3cr-et_X"), $field['signature']);
            $this->assertStringNotContainsString('s3cr-et_X', $upload->body());

            // A new logo removes the old one
            $this->post("$url/logo", ['logo' => UploadedFile::fake()->image('b.jpg', 50, 50)])->assertOk();
            $this->assertSame($id, $sent()->first(fn ($request) => str_ends_with($request->url(), '/image/destroy'))['public_id']);

            // If Cloudinary refuses, the company keeps the logo it had
            $before = $company->fresh()->logo;
            $broken = true;
            $this->post("$url/logo", ['logo' => UploadedFile::fake()->image('c.png', 50, 50)])->assertServerError();
            $this->assertSame($before, $company->fresh()->logo);
            $broken = false;

            // At the start of the server: a wrong key is noticed, a good one is used
            $this->artisan('pictures:check')->expectsOutputToContain('Cloudinary works')->assertExitCode(0);
            $broken = true;
            $this->artisan('pictures:check')->expectsOutputToContain('Invalid Signature')->assertExitCode(2);
            $broken = false;

            // A CV is private: it never goes to Cloudinary
            $count = $sent()->count();
            Sanctum::actingAs($this->user('seeker'));
            $cv = $this->post('/api/seeker/resumes', ['title' => 'CV', 'file' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf')])->assertCreated()->json('data.file');
            $this->assertFileExists("$root/$cv");
            $this->assertSame($count, $sent()->count());
        } finally {
            \Illuminate\Support\Facades\File::deleteDirectory($root);
        }
    }

    public function test_only_applicants_can_review_a_company(): void
    {
        $employer = $this->employer();
        $other = $this->employer();
        $seeker = $this->user('seeker');
        $review = fn ($boss, $stars) => $this->postJson('/api/reviews', ['company_id' => $boss->company->id, 'rating' => $stars, 'comment' => 'text']);
        Sanctum::actingAs($seeker);
        $review($employer, 1)->assertForbidden();
        $application = Application::create(['job_id' => $this->job($employer)->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        $review($other, 1)->assertForbidden();
        $review($employer, 5)->assertCreated();

        // Someone who already wrote one can still correct it
        $application->delete();
        $review($employer, 4)->assertOk()->assertJsonPath('data.rating', 4);
        $this->assertDatabaseCount('reviews', 1);
    }

    public function test_employer_hears_what_the_admin_decided(): void
    {
        $employer = $this->employer('pending');
        $id = $employer->company->id;
        $admin = $this->user('admin');
        $news = fn () => $employer->notifications()->where('type', 'company')->count();
        Sanctum::actingAs($admin);
        $this->putJson("/api/admin/companies/$id/status", ['status' => 'approved'])->assertOk();
        $this->assertDatabaseHas('notifications', ['user_id' => $employer->id, 'type' => 'company', 'link' => '/employer/company', 'title' => 'ក្រុមហ៊ុនត្រូវបានអនុម័ត']);

        // The same status again, or another change, is no news
        $this->putJson("/api/admin/companies/$id/status", ['status' => 'approved'])->assertOk();
        $this->putJson("/api/admin/companies/$id", ['name' => 'New name'])->assertOk();
        $this->assertSame(1, $news());
        $this->putJson("/api/admin/companies/$id", ['status' => 'rejected'])->assertOk();
        $this->putJson("/api/admin/companies/$id/status", ['status' => 'suspended'])->assertOk();
        $this->assertSame(3, $news());

        // A company of the admin has no employer to tell
        $own = $admin->company()->create(['name' => 'Client', 'status' => 'pending']);
        $this->putJson("/api/admin/companies/{$own->id}/status", ['status' => 'approved'])->assertOk();
        $this->assertSame(0, $admin->notifications()->where('type', 'company')->count());
    }

    public function test_strangers_cannot_write_to_each_other(): void
    {
        $employer = $this->employer();
        $rival = $this->employer();
        $seeker = $this->user('seeker');
        $stranger = $this->user('seeker');
        $write = function ($from, $to, $more = []) {
            Sanctum::actingAs($from);

            return $this->postJson('/api/messages', ['receiver_id' => $to->id, 'message' => 'Hi'] + $more);
        };
        $write($seeker, $stranger)->assertForbidden();
        $write($employer, $rival)->assertForbidden();
        $write($employer, $seeker)->assertForbidden();
        $write($seeker, $this->user('admin'))->assertForbidden();
        $this->assertDatabaseCount('messages', 0);
        $this->assertDatabaseCount('notifications', 0);
        Sanctum::actingAs($employer);
        $this->getJson("/api/messages/conversation/{$rival->id}")->assertOk()->assertJsonPath('partner', null);

        // An application opens the chat for that company only, and only for the two of them
        $mine = Application::create(['job_id' => $this->job($employer)->id, 'user_id' => $seeker->id, 'status' => 'pending', 'applied_at' => now()]);
        $write($employer, $seeker, ['application_id' => $mine->id])->assertCreated();
        $write($rival, $seeker)->assertForbidden();
        $write($stranger, $employer, ['application_id' => $mine->id])->assertUnprocessable();

        // A seeker may start, then the employer may answer. An admin may always write, and gets an answer.
        $write($stranger, $rival)->assertCreated();
        $write($rival, $stranger)->assertCreated();
        $admin = $this->user('admin');
        $write($admin, $stranger)->assertCreated();
        $write($stranger, $admin)->assertCreated();
    }

    public function test_home_page_shows_three_good_reviews_or_none(): void
    {
        $shown = $this->employer()->company;
        $hidden = $this->employer('suspended')->company;
        $add = function ($company, $rating, $daysAgo, $status = 'approved') {
            $review = \App\Models\Review::create(['company_id' => $company->id, 'user_id' => $this->user('seeker')->id,
                'rating' => $rating, 'comment' => 'text', 'status' => $status]);
            $review->forceFill(['created_at' => now()->subDays($daysAgo)])->save();

            return $review->id;
        };
        $add($shown, 3, 0);
        $add($shown, 5, 0, 'rejected');
        $add($hidden, 5, 0);
        $oldest = $add($shown, 5, 9);
        $second = $add($shown, 4, 2);
        $this->getJson('/api/reviews/featured')->assertOk()->assertJsonCount(0, 'data');

        $third = $add($shown, 5, 3);
        $ids = fn () => array_column($this->getJson('/api/reviews/featured')->assertOk()->json('data'), 'id');
        $this->assertSame([$second, $third, $oldest], $ids());
        $newest = $add($shown, 4, 1);
        $this->assertSame([$newest, $second, $third], $ids());

        $first = $this->getJson('/api/reviews/featured')->json('data.0');
        $this->assertEqualsCanonicalizing(['id', 'name', 'logo', 'logo_url'], array_keys($first['company']));
        $this->assertEqualsCanonicalizing(['id', 'name', 'avatar'], array_intersect(array_keys($first['user']), ['id', 'name', 'avatar', 'email', 'phone']));
    }

    public function test_admin_writes_articles_that_visitors_read(): void
    {
        Storage::fake('public');
        $first = $this->getJson('/api/articles')->assertOk()->assertJsonPath('data.total', 4)
            ->assertJsonMissingPath('data.data.0.body')->assertJsonMissingPath('data.data.0.cover')->json('data.data');
        foreach ($first as $article) {
            $this->assertFileExists(base_path('../frontend/public' . $article['cover_url']));
            $this->getJson("/api/articles/{$article['id']}")->assertOk()->assertJsonCount(3, 'more')->assertJsonMissing(['body' => '']);
        }

        $text = ['title' => 'T', 'summary' => 'S', 'body' => "## H\n- one", 'status' => 'draft'];
        $this->postJson('/api/admin/articles', $text)->assertUnauthorized();
        foreach (['seeker', 'employer'] as $role) {
            Sanctum::actingAs($this->user($role));
            $this->postJson('/api/admin/articles', $text)->assertForbidden();
            $this->deleteJson("/api/admin/articles/{$first[0]['id']}")->assertForbidden();
        }

        Sanctum::actingAs($this->user('admin'));
        $this->postJson('/api/admin/articles', ['title' => ''])->assertJsonValidationErrors(['title', 'summary', 'body', 'status']);
        $this->post('/api/admin/articles', $text + ['cover' => UploadedFile::fake()->create('a.svg', 5, 'image/svg+xml')], ['Accept' => 'application/json'])
            ->assertJsonValidationErrors(['cover']);
        $id = $this->post('/api/admin/articles', $text + ['cover' => UploadedFile::fake()->image('a.png')], ['Accept' => 'application/json'])
            ->assertCreated()->assertJsonPath('data.published_at', null)->json('data.id');
        $cover = \App\Models\Article::find($id)->cover;
        Storage::disk('public')->assertExists($cover);

        // Nobody else sees a draft
        $this->getJson("/api/articles/$id")->assertNotFound();
        $this->getJson('/api/articles')->assertJsonPath('data.total', 4);
        $this->getJson('/api/admin/articles')->assertOk()->assertJsonCount(5, 'data')->assertJsonPath('data.0.body', $text['body']);

        $date = $this->postJson("/api/admin/articles/$id", ['status' => 'published'])->assertOk()->assertJsonPath('data.title', 'T')->json('data.published_at');
        $this->getJson('/api/articles')->assertJsonPath('data.data.0.id', $id);
        $this->travel(2)->days();
        $this->postJson("/api/admin/articles/$id", ['title' => 'New', 'remove_cover' => true])->assertOk()
            ->assertJsonPath('data.published_at', $date)->assertJsonPath('data.cover_url', null);
        Storage::disk('public')->assertMissing($cover);

        $this->postJson("/api/admin/articles/$id", ['cover' => null, 'body' => ''])->assertJsonValidationErrors(['body']);
        $this->deleteJson("/api/admin/articles/$id")->assertOk();
        $this->deleteJson("/api/admin/articles/{$first[0]['id']}")->assertOk();
        $this->getJson('/api/articles')->assertJsonPath('data.total', 3);
    }
}
