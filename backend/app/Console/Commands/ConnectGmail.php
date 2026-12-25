<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

/** Lets the website send real emails with a Gmail account. .env is changed only after a test email was sent. */
class ConnectGmail extends Command
{
    protected $signature = 'mail:connect-gmail {--host=smtp.gmail.com} {--port=587}';

    protected $description = 'Send a test email with Gmail, then save the settings in .env';

    public function handle(): int
    {
        $this->note('started, settings file: '.$this->laravel->environmentFilePath());
        $email = $this->askUntilRight(
            fn () => $this->ask('1) Your Gmail address (example: name@gmail.com)'),
            function (string $text) {
                $text = strtolower($text);
                // "name" alone means name@gmail.com, but 16 letters are most likely the app password
                if (preg_match('/^[a-z0-9.]{6,30}$/', $text) && ! preg_match('/^[a-z]{16}$/', $text)) {
                    $text .= '@gmail.com';
                }

                return filter_var($text, FILTER_VALIDATE_EMAIL) ?: null;
            },
            'That is not an email address. Type your Gmail address here first. The 16 letters come after it.'
        );
        // Google shows the letters in groups of four, the spaces do not count
        $password = $email ? $this->askUntilRight(
            fn () => $this->secret('2) App password, 16 letters (nothing shows while you type or paste)'),
            fn (string $text) => preg_match('/^[a-z]{16}$/i', $text) ? $text : null,
            'An app password has 16 letters. Your normal Gmail password does not work. Make one at https://myaccount.google.com/apppasswords'
        ) : null;
        if (! $email || ! $password) {
            $this->error('Nothing was changed.');

            return self::FAILURE;
        }

        $settings = [
            'MAIL_MAILER' => 'smtp',
            'MAIL_HOST' => $this->option('host'),
            'MAIL_PORT' => $this->option('port'),
            'MAIL_USERNAME' => $email,
            'MAIL_PASSWORD' => $password,
            'MAIL_ENCRYPTION' => 'tls',
            'MAIL_FROM_ADDRESS' => $email,
        ];
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => $settings['MAIL_HOST'],
            'mail.mailers.smtp.port' => (int) $settings['MAIL_PORT'],
            'mail.mailers.smtp.username' => $email,
            'mail.mailers.smtp.password' => $password,
            'mail.mailers.smtp.encryption' => 'tls',
            'mail.mailers.smtp.timeout' => 20,
            'mail.from.address' => $email,
        ]);

        $this->line('Sending a test email to '.$email.' ...');
        try {
            Mail::purge('smtp');
            Mail::raw('Gmail ត្រូវបានភ្ជាប់ជាមួយ '.config('app.name').' ហើយ។ ឥឡូវគេហទំព័រអាចផ្ញើអ៊ីមែលបាន។', fn ($message) => $message
                ->to($email)
                ->subject(config('app.name').': Gmail ភ្ជាប់រួចហើយ'));
        } catch (Throwable $e) {
            $this->note('stopped: Gmail refused. '.preg_replace('/\S+@\S+/', '***', substr($e->getMessage(), 0, 300)));
            $this->error('Gmail did not accept it. Nothing was changed.');
            $this->line(str_contains($e->getMessage(), '535')
                ? 'The email or the app password is wrong. Make a new app password and try again.'
                : $e->getMessage());

            return self::FAILURE;
        }

        $this->note('test email sent');
        if (! $this->saveEnv($settings)) {
            $this->note('stopped: could not save the settings file');
            $this->error('The test email was sent, but the settings could not be saved in '.$this->laravel->environmentFilePath());

            return self::FAILURE;
        }
        $this->note('saved');
        $this->info('Done. Look in your inbox (or Spam) for the test email.');
        $this->line('Now restart the backend: Ctrl + C, then php artisan serve');

        return self::SUCCESS;
    }

    /** Asks up to five times. `check` gets the answer without spaces and returns the value, or null when it is wrong. */
    private function askUntilRight(callable $ask, callable $check, string $help): ?string
    {
        for ($try = 1; $try <= 5; $try++) {
            $text = preg_replace('/\s+/u', '', (string) $ask());
            if ($value = $check($text)) {
                return $value;
            }
            $this->note('asked again: '.strlen($text).' characters, '.(str_contains($text, '@') ? 'with @' : 'no @').'. '.strtok($help, '.'));
            $this->error($help);
        }
        $this->note('stopped: five wrong answers');

        return null;
    }

    /** Steps for finding out what went wrong. Never holds the address or the password. */
    private function note(string $text): void
    {
        file_put_contents(storage_path('logs/connect-gmail.log'), now('Asia/Phnom_Penh')->format('Y-m-d H:i:s').' '.$text.PHP_EOL, FILE_APPEND);
    }

    /** True when the file really holds the new settings */
    private function saveEnv(array $settings): bool
    {
        $path = $this->laravel->environmentFilePath();
        $env = file_get_contents($path);
        foreach ($settings as $key => $value) {
            $line = $key.'="'.addcslashes($value, '\\"$').'"';
            $env = preg_replace_callback("/^#?[ \t]*{$key}=.*$/m", fn () => $line, $env, 1, $found);
            if (! $found) {
                $env = rtrim($env)."\n{$line}\n";
            }
        }
        file_put_contents($path, $env);
        clearstatcache();

        return file_get_contents($path) === $env && str_contains($env, 'MAIL_MAILER="smtp"');
    }
}
