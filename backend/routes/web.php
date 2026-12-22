<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\CarsController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\LegacyController;

// Limit the CSRF exemption to the three read-only compatibility routes.
Route::post('/api/{catalogue}', [App\Http\Controllers\SharedCatalogue::class, 'catalogue'])
    ->whereIn('catalogue', ['items','Hotels','Galery'])
    ->withoutMiddleware(Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);

Route::get('/api/contact', [SiteController::class, 'contactSettings']);
Route::post('/api/contact', [SiteController::class, 'contact'])->middleware('throttle:5,1');
Route::get('/api/cars', [CarsController::class, 'index']);

Route::get('/admin', fn () => redirect()->away(config('services.admin.frontend')));
Route::get('/', function () {
    if (is_file(public_path('index.html'))) {
        return response()->file(public_path('index.html'));
    }

    return view('welcome');
});

// The public host never serves admin sessions or private data.
Route::domain(parse_url(config('services.admin.frontend'), PHP_URL_HOST))->group(function () {
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])
        ->middleware('throttle:google-login')->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])
        ->middleware('throttle:google-login')->name('auth.google.callback');

    Route::middleware(['auth', 'admin'])->group(function () {
        Route::get('/auth/me', [GoogleAuthController::class, 'me'])->name('auth.me');
        Route::post('/auth/logout', [GoogleAuthController::class, 'logout'])
            ->middleware('throttle:logout')->name('auth.logout');
        Route::match(['get','post','delete'], '/api/whitelist', [App\Http\Controllers\AdminAccessController::class, 'handle'])
            ->middleware('throttle:30,1');
        Route::get('/api/inbox', [SiteController::class, 'inbox']);
        Route::put('/api/cars', [CarsController::class, 'save']);
        Route::get('/api/{action}', [LegacyController::class, 'handle'])
            ->whereIn('action', ['Posts','Hotels','bookings']);
        Route::post('/api/{action}', [LegacyController::class, 'handle'])
            ->whereIn('action', ['UpPost.php','DelPosts','EditHotels','hotel.php','bookingsactions']);
    });
});
