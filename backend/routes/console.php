<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('geotravels:check', function () {
    if (!config('services.legacy.shared')
        || config('database.default') !== 'mariadb'
        || config('database.connections.mariadb.database') !== 'geotrav6_murmani'
        || config('auth.admin_table') !== 'gt_admin_accounts'
        || config('app.debug') || !config('app.key')
        || config('app.url') !== 'https://geotravels.ge'
        || config('services.admin.frontend') !== 'https://admin.geotravels.ge'
        || !config('services.google.client_id') || !config('services.google.client_secret')
        || !App\AdminAccess::owner()
        || config('services.google.redirect') !== 'https://admin.geotravels.ge/auth/google/callback') {
        $this->error('Production settings are incomplete. Check the private environment file.');
        return 1;
    }
    try {
        $this->line('Additional admin accounts allowed: '.count(App\AdminAccess::guests()));
        foreach (['turs','hotels','reservation'] as $table) {
            $this->line($table.' = '.DB::table($table)->count());
        }
        foreach (['translations','vehicles','site_content','admin_accounts','contact_requests'] as $name) {
            $this->line($name.' = '.DB::table('gt_'.$name)->count());
        }
    } catch (Throwable $e) {
        $this->error('Database read failed. Check MariaDB connectivity and table permissions.');
        return 1;
    }
    $this->info('Production settings and database reads verified. Test sign-in and writes separately.');
    return 0;
})->purpose('Check hosted GeoTravels configuration and table access without changing records');
