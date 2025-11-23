<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates sync_queue table for CORE-002 (Offline-First Synchronization)
     * Stores pending changes to be synced when device comes online
     */
    public function up(): void
    {
        Schema::create('sync_queue', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('entity_type'); // e.g., 'assessment', 'attendance', 'quiz_response'
            $table->unsignedBigInteger('entity_id');
            $table->enum('action', ['create', 'update', 'delete'])->default('create');
            $table->json('data'); // The actual data to sync
            $table->enum('status', ['pending', 'synced', 'failed'])->default('pending');
            $table->text('error_message')->nullable();
            $table->integer('sync_attempts')->default(0);
            $table->timestamp('last_attempt_at')->nullable();
            $table->timestamps();
            
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sync_queue');
    }
};
