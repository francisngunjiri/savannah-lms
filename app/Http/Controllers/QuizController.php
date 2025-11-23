<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * QuizController
 * Manages quiz operations, student responses, and scoring
 */
class QuizController extends Controller
{
    /**
     * Create a new quiz manually.
     */
    public function store(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'questions' => 'required|array|min:1',
        ]);

        $quiz = Quiz::create([
            'class_id' => $request->class_id,
            'teacher_id' => Auth::id(),
            'title' => $request->title,
            'description' => $request->description,
            'questions' => $request->questions,
            'total_questions' => count($request->questions),
            'ai_generated' => false,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Quiz created successfully',
            'data' => $quiz,
        ], 201);
    }

    /**
     * Get a quiz with its questions.
     */
    public function show($quizId)
    {
        $quiz = Quiz::with(['classModel', 'teacher'])->findOrFail($quizId);

        return response()->json([
            'status' => 'success',
            'data' => $quiz,
        ]);
    }

    /**
     * Get all quizzes for a class.
     */
    public function getByClass($classId)
    {
        $quizzes = Quiz::where('class_id', $classId)
            ->with('teacher')
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $quizzes,
        ]);
    }

    /**
     * Update quiz details (not questions).
     */
    public function update(Request $request, $quizId)
    {
        $quiz = Quiz::findOrFail($quizId);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
        ]);

        $quiz->update($request->only(['title', 'description']));

        return response()->json([
            'status' => 'success',
            'message' => 'Quiz updated successfully',
            'data' => $quiz,
        ]);
    }

    /**
     * Delete a quiz.
     */
    public function destroy($quizId)
    {
        $quiz = Quiz::findOrFail($quizId);
        
        // Authorization check
        if ($quiz->teacher_id !== Auth::id() && Auth::user()->role !== 'admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized',
            ], 403);
        }

        $quiz->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Quiz deleted successfully',
        ]);
    }
}
