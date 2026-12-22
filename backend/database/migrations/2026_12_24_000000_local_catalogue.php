<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        if (config('database.default') !== 'sqlite') return;
        Schema::create('gt_translations', function (Blueprint $t) {
            $t->string('resource');
            $t->unsignedBigInteger('item_id');
            $t->string('locale');
            $t->json('payload');
            $t->primary(['resource','item_id','locale']);
        });
    }
    public function down(): void {
        if (config('database.default') !== 'sqlite') return;
        Schema::dropIfExists('gt_translations');
    }
};
