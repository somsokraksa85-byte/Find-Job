<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

// Logos, covers and job pictures. CVs and chat files are not here: they need a signed link.
Route::get('/storage/{path}', App\Http\Controllers\PictureController::class)
    ->where('path', '(companies/(logos|covers)|jobs/images)/[\w-]+\.\w+')
    ->withoutMiddleware('web');

Route::get('/', function () {
    return view('welcome');
});
