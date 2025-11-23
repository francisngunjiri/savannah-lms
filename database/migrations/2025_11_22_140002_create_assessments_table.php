<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates assessments table for ACAD-001 (Polymorphic Gradebook)
     */
    public function up(): void
    {
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained()->onDelete('cascade');
            $table->foreignId('grading_strategy_id')->constrained()->onDelete('restrict');
            $table->foreignId('teacher_id')->constrained('users')->onDelete('cascade');
            $table->string('subject'); // e.g., 'Math', 'Physics', 'English'
            $table->string('title'); // e.g., 'Midterm Exam'
            $table->text('description')->nullable();
            $table->date('assessment_date');
            $table->json('grades'); // Stores grade data per student
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessments');
    }
};
