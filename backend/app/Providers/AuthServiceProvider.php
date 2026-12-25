<?php

namespace App\Providers;

// use Illuminate\Support\Facades\Gate;
use App\Models\Setting;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Notifications\Messages\MailMessage;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        //
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        ResetPassword::toMailUsing(function ($user, string $token) {
            // The link opens the React page, not a Laravel route
            $url = config('app.frontend_url') . '/reset-password/' . $token
                . '?email=' . urlencode($user->getEmailForPasswordReset());
            $site = Setting::publicValues()['site_name'];

            return (new MailMessage)
                ->subject("ប្តូរពាក្យសម្ងាត់ - $site")
                ->action('ប្តូរពាក្យសម្ងាត់', $url)
                ->view('emails.reset-password', [
                    'site' => $site,
                    'name' => $user->name,
                    'url' => $url,
                    'minutes' => config('auth.passwords.users.expire'),
                ]);
        });
    }
}
