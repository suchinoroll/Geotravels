<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    /** Keep every future admin API route behind an explicit role check. */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user?->role !== 'admin' || !$user->google_id || !$user->email_verified_at ||
            !in_array($user->email, config('services.admin.emails'), true)) {
            auth()->logout();
            $request->session()->invalidate();
            abort(403, 'Administrator access is required.');
        }

        return $next($request);
    }
}
