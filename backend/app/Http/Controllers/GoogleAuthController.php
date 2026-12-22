<?php

namespace App\Http\Controllers;

use App\AdminAccess;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    /** Redirect an administrator to Google's own sign-in screen. */
    public function redirect(): RedirectResponse
    {
        if (!$this->configured()) {
            return redirect()->away($this->adminUrl('auth=setup'));
        }

        return Socialite::driver('google')
            ->scopes(['openid', 'profile', 'email'])
            ->redirect();
    }

    /**
     * Exchange the authorization code server-side, then allow only known admins.
     * Socialite uses the regular stateful flow here, so CSRF state validation remains enabled.
     */
    public function callback(Request $request): RedirectResponse
    {
        if (!$this->configured()) {
            return redirect()->away($this->adminUrl('auth=setup'));
        }
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Laravel\Socialite\Two\InvalidStateException|\GuzzleHttp\Exception\GuzzleException $error) {
            return redirect()->away($this->adminUrl('auth=failed'));
        }
        $email = mb_strtolower((string) $googleUser->getEmail());
        $id = (string) $googleUser->getId();

        if (!$id || ($googleUser->getRaw()['email_verified'] ?? false) !== true ||
            !AdminAccess::allowed($email) ||
            (!str_ends_with($email, '@gmail.com') && empty($googleUser->getRaw()['hd'])) ||
            User::where('email', $email)->where(function ($query) use ($id) {
                $query->whereNull('google_id')->orWhere('google_id', '!=', $id);
            })->exists()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->away($this->adminUrl('auth=denied'));
        }

        $user = User::where('google_id', $id)->first();
        if ($user && $user->role !== 'admin') {
            return redirect()->away($this->adminUrl('auth=denied'));
        }
        if (!$user) {
            $user = new User();
            $user->google_id = $id;
            $user->role = 'admin';
            $user->password = Str::random(64);
        }
        $user->name = $googleUser->getName() ?: $email;
        $user->email = $email;
        $user->email_verified_at = now();
        $user->save();

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->away($this->adminUrl('auth=success'));
    }

    /** Expose only safe admin data for the React app. */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user()->only(['id', 'name', 'email', 'role']) + ['isOwner'=>AdminAccess::isOwner($request->user()->email)],
            'csrf' => csrf_token(),
            'legacyWrites' => config('services.legacy.writes') && (config('services.legacy.shared') || filled(config('services.legacy.token'))),
        ])->header('Cache-Control', 'no-store');
    }

    /** End the cookie session cleanly. */
    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true]);
    }

    private function configured(): bool
    {
        return AdminAccess::owner() !== '' && config('services.google.client_id')
            && config('services.google.client_secret') && config('services.google.redirect');
    }

    private function adminUrl(string $query): string
    {
        return rtrim(config('services.admin.frontend'), '/') . '/?' . $query;
    }
}
