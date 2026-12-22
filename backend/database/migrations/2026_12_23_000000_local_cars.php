<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (config('database.default') !== 'sqlite') return;
        Schema::create('gt_vehicles', function (Blueprint $table) {
            $table->unsignedBigInteger('id')->primary();
            $table->json('payload');
        });
        Schema::create('gt_site_content', function (Blueprint $table) {
            $table->string('section')->primary();
            $table->integer('revision');
            $table->json('payload');
        });
    }

    public function down(): void
    {
        if (config('database.default') !== 'sqlite') return;
        Schema::dropIfExists('gt_vehicles');
        Schema::dropIfExists('gt_site_content');
    }
};
