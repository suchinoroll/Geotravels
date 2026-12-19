<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GoogleAuthController;

Route::get('/', function () {
    return view('welcome');
});

// Google OAuth is intentionally restricted to the site's admin team.
Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])
    ->middleware('throttle:google-login')
    ->name('auth.google.redirect');

Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])
    ->middleware('throttle:google-login')
    ->name('auth.google.callback');

Route::get('/auth/me', [GoogleAuthController::class, 'me'])
    ->middleware(['auth', 'admin'])
    ->name('auth.me');

Route::post('/auth/logout', [GoogleAuthController::class, 'logout'])
    ->middleware(['auth', 'admin', 'throttle:logout'])
    ->name('auth.logout');
