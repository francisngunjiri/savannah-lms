<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the grading_strategies table for ACAD-001 (Polymorphic Gradebook)
     * Supports different grading modes: CBC rubrics vs IGCSE percentages vs University grades
     */
    public function up(): void
    {
        Schema::create('grading_strategies', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., 'CBC Rubrics', 'IGCSE Percentage', 'University Grade'
            $table->string('type'); // 'rubric', 'percentage', 'letter_grade'
            $table->json('config'); // Stores grading scale (e.g., ["Exceeding", "Meeting", "Approaching", "Below"])
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('grading_strategies');
    }
};
