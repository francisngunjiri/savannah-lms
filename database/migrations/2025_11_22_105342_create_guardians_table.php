<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('guardians', function (Blueprint $table) {
            $table->id();
            // Link to the user authentication table (if using Laravel Breeze/Jetstream)
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->unique()->nullable();
            
            // CRITICAL for SMS and M-Pesa features
            $table->string('phone_number')->unique(); 
            
            // Required for BursarController logic
            $table->decimal('outstanding_balance', 10, 2)->default(0.00); 
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('guardians');
    }
};