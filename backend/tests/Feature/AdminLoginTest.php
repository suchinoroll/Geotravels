<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use RefreshDatabase;

    private function google(string $email, bool $verified = true): void
    {
        config([
            'services.admin.emails' => ['admin@gmail.com'],
            'services.google.client_id' => 'test',
            'services.google.client_secret' => 'test',
            'services.google.redirect' => 'http://localhost:8000/auth/google/callback',
        ]);
        $account = (new User)->setRaw(['email_verified' => $verified])->map(['id' => '123', 'email' => $email]);
        Socialite::shouldReceive('driver->user')->andReturn($account);
    }

    public function test_admin_session_and_logout(): void
    {
        $this->getJson('/auth/me')->assertUnauthorized();
        $this->google('admin@gmail.com');
        $this->get('/auth/google/callback')->assertRedirect();
        $this->getJson('/auth/me')->assertOk()->assertJsonPath('user.role', 'admin')->assertJsonStructure(['csrf']);
        $this->postJson('/auth/logout')->assertOk();
        $this->assertGuest();
    }

    public function test_revoked_email_loses_access(): void
    {
        $this->google('admin@gmail.com');
        $this->get('/auth/google/callback');
        config(['services.admin.emails' => []]);
        $this->getJson('/auth/me')->assertForbidden();
        $this->assertGuest();
    }

    public function test_unknown_email_is_denied(): void
    {
        $this->google('visitor@gmail.com');
        $this->get('/auth/google/callback')->assertRedirect();
        $this->assertGuest();
        $this->assertDatabaseCount('users', 0);
    }

    public function test_unverified_email_is_denied(): void
    {
        $this->google('admin@gmail.com', false);
        $this->get('/auth/google/callback')->assertRedirect();
        $this->assertGuest();
        $this->assertDatabaseCount('users', 0);
    }
}
