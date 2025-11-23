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
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            
            // CRITICAL: Foreign keys
            $table->foreignId('guardian_id')->constrained()->onDelete('cascade');
            $table->unsignedBigInteger('school_id')->nullable(); // Will add FK constraint in later migration
            
            $table->string('first_name');
            $table->string('last_name');
            $table->string('admission_number')->unique();
            
            $table->unsignedBigInteger('class_id')->nullable(); // Will add FK constraint in later migration
            
            $table->decimal('current_fee_balance', 10, 2)->default(0.00);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};