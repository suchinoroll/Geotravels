<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The hosted MariaDB schema already includes the inbox.
        if (config('database.default') !== 'sqlite') return;
        Schema::create('gt_contact_requests', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('email', 254);
            $table->string('dates')->nullable();
            $table->text('message');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        if (config('database.default') === 'sqlite') Schema::dropIfExists('gt_contact_requests');
    }
};
