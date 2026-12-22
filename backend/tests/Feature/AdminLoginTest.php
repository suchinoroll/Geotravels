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

    public function test_public_host_does_not_serve_administration(): void
    {
        $this->getJson('http://localhost/api/bookings')->assertNotFound();
        $this->getJson('http://localhost/auth/me')->assertNotFound();
        $this->getJson('http://admin.localhost/auth/me')->assertUnauthorized();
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

    public function test_google_login_uses_the_configured_admin_table(): void
    {
        \Illuminate\Support\Facades\Schema::rename('users', 'gt_admin_accounts');
        config(['auth.admin_table' => 'gt_admin_accounts']);
        $this->google('admin@gmail.com');
        $this->get('/auth/google/callback')->assertRedirect();
        $this->getJson('/auth/me')->assertOk()->assertJsonPath('user.role', 'admin');
        $this->assertDatabaseCount('gt_admin_accounts', 1);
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
    public function test_only_owner_controls_access_and_revocation_is_immediate(): void
    {
        $this->getJson('/api/whitelist')->assertUnauthorized();
        $this->google('admin@gmail.com');
        $this->get('/auth/google/callback')->assertRedirect();
        $owner = auth()->user();
        $this->getJson('/auth/me')->assertJsonPath('user.isOwner',true);
        $this->getJson('/api/whitelist')->assertExactJson(['owner'=>'admin@gmail.com','emails'=>[]]);
        $this->deleteJson('/api/whitelist',['email'=>'ADMIN@gmail.com'])->assertStatus(422);
        $this->postJson('/api/whitelist',['email'=>'invalid'])->assertStatus(422);
        $this->postJson('/api/whitelist',['email'=>'Other@gmail.com'])->assertOk()->assertJsonPath('emails.0','other@gmail.com');
        $this->postJson('/api/whitelist',['email'=>'other@gmail.com'])->assertJsonCount(1,'emails');
        $other = \App\Models\User::factory()->create(['role'=>'admin','google_id'=>'456','email'=>'other@gmail.com']);
        $this->actingAs($other)->getJson('/auth/me')->assertOk()->assertJsonPath('user.isOwner',false);
        $this->getJson('/api/whitelist')->assertForbidden();
        $this->postJson('/api/whitelist',['email'=>'stranger@gmail.com'])->assertForbidden();
        $this->deleteJson('/api/whitelist',['email'=>'other@gmail.com'])->assertForbidden();
        $this->actingAs($owner)->deleteJson('/api/whitelist',['email'=>'other@gmail.com'])->assertOk()->assertJsonCount(0,'emails');
        $this->actingAs($other)->getJson('/auth/me')->assertForbidden();
        $this->assertGuest();
    }

    public function test_granted_google_account_can_sign_in_but_is_not_owner(): void
    {
        $this->google('other@gmail.com');
        \App\AdminAccess::change('other@gmail.com',true);
        $this->get('/auth/google/callback')->assertRedirect();
        $this->getJson('/auth/me')->assertOk()->assertJsonPath('user.isOwner',false);
        $this->getJson('http://localhost/api/whitelist')->assertNotFound();
    }
}
