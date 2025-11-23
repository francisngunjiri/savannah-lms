<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the classes table for ACAD-001 (Polymorphic Gradebook)
     */
    public function up(): void
    {
        Schema::create('classes', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., "Grade 4A", "Year 10 Physics"
            $table->string('curriculum')->default('cbc'); // 'cbc', 'igcse', 'uni'
            $table->string('stream')->nullable(); // A, B, C, etc.
            $table->integer('grade_level'); // 1-13 or KG-Form 4
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classes');
    }
};
