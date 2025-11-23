<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\ClassModel;
use App\Models\GradingStrategy;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * ACAD-001: Assessment Controller
 * Handles polymorphic grading (CBC Rubrics vs IGCSE %)
 */
class AssessmentController extends Controller
{
    /**
     * Create a new assessment with specified grading strategy.
     */
    public function store(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'grading_strategy_id' => 'required|exists:grading_strategies,id',
            'subject' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'assessment_date' => 'required|date',
            'grades' => 'nullable|array',
        ]);

        $assessment = Assessment::create([
            'class_id' => $request->class_id,
            'grading_strategy_id' => $request->grading_strategy_id,
            'teacher_id' => Auth::id(),
            'subject' => $request->subject,
            'title' => $request->title,
            'description' => $request->description,
            'assessment_date' => $request->assessment_date,
            'grades' => $request->grades ?? [],
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Assessment created successfully',
            'data' => $assessment,
        ], 201);
    }

    /**
     * Get assessments for a specific class.
     */
    public function getByClass(Request $request, $classId)
    {
        $assessments = Assessment::where('class_id', $classId)
            ->with(['teacher', 'gradingStrategy'])
            ->orderBy('assessment_date', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $assessments,
        ]);
    }

    /**
     * Update grades for an assessment.
     */
    public function updateGrades(Request $request, $assessmentId)
    {
        $request->validate([
            'grades' => 'required|array',
        ]);

        $assessment = Assessment::findOrFail($assessmentId);
        $assessment->update(['grades' => $request->grades]);

        return response()->json([
            'status' => 'success',
            'message' => 'Grades updated successfully',
            'data' => $assessment,
        ]);
    }

    /**
     * Get a specific assessment with grades.
     */
    public function show($assessmentId)
    {
        $assessment = Assessment::with(['classModel', 'teacher', 'gradingStrategy'])
            ->findOrFail($assessmentId);

        return response()->json([
            'status' => 'success',
            'data' => $assessment,
        ]);
    }
}
