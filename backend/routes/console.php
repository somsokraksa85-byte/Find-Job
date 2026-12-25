<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
|
| This file is where you may define all of your Closure based console
| commands. Each Closure is bound to a command instance allowing a
| simple approach to interacting with each command's IO methods.
|
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('pictures:check', function () {
    $link = env('CLOUDINARY_URL');
    if (config('filesystems.disks.public.driver') !== 'cloudinary') {
        $this->line('Pictures: ' . ($link ? 'CLOUDINARY_URL is not complete, it must look like cloudinary://key:secret@cloud' : 'no CLOUDINARY_URL') . '. They stay on this server');

        return 0;
    }
    [$says, $refused] = Illuminate\Support\Facades\Storage::disk('public')->getAdapter()->check();
    $this->line("Pictures: $says" . ($refused ? '. Correct CLOUDINARY_URL: until then they stay on this server' : ''));

    // Only a wrong key: when Cloudinary is just slow, its pictures are still the right ones
    return $refused ? 2 : 0;
})->purpose('Says where uploaded pictures are kept');
