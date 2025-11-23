<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;
use Google\Client;
use Google\Service\Generative;

/**
 * AI-001: AI Quiz Generator Controller
 * Integrates with Google Gemini API to generate quizzes from lesson PDFs
 */
class AiController extends Controller
{
    /**
     * Generate a quiz from uploaded lesson PDF using Gemini AI.
     * 
     * Step 1: Teacher uploads PDF
     * Step 2: PHP sends file to Google Gemini API
     * Step 3: Gemini returns quiz JSON
     * Step 4: Save to database
     */
    public function generateQuiz(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'title' => 'required|string|max:255',
            'pdf_file' => 'required|file|mimes:pdf|max:10240', // Max 10MB
            'number_of_questions' => 'nullable|integer|min:5|max:50',
        ]);

        try {
            // 1. Store the uploaded PDF
            $pdfPath = $request->file('pdf_file')->store('lesson-pdfs', 'local');
            $pdfContent = file_get_contents(storage_path('app/' . $pdfPath));

            // 2. Prepare Gemini API call
            $prompt = $this->buildGeminiPrompt(
                $pdfContent,
                $request->input('number_of_questions', 10)
            );

            // 3. Call Google Gemini API
            $geminiResponse = $this->callGeminiAPI($prompt);

            // 4. Parse and validate Gemini response
            $questions = $this->parseGeminiResponse($geminiResponse);

            if (empty($questions)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Failed to generate questions from PDF',
                ], 422);
            }

            // 5. Save quiz to database
            $quiz = Quiz::create([
                'class_id' => $request->class_id,
                'teacher_id' => Auth::id(),
                'title' => $request->title,
                'description' => 'AI-generated quiz from lesson PDF',
                'questions' => $questions,
                'total_questions' => count($questions),
                'ai_generated' => true,
                'source_file_path' => $pdfPath,
            ]);

            Log::info('Quiz generated successfully via Gemini AI', [
                'quiz_id' => $quiz->id,
                'teacher_id' => Auth::id(),
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Quiz generated successfully',
                'data' => $quiz,
            ], 201);

        } catch (\Exception $e) {
            Log::error('AI Quiz Generation Failed', [
                'error' => $e->getMessage(),
                'teacher_id' => Auth::id(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to generate quiz: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Build prompt for Gemini API.
     */
    private function buildGeminiPrompt(string $pdfContent, int $numQuestions): string
    {
        return <<<PROMPT
Based on the following lesson content, generate exactly $numQuestions multiple-choice or short-answer questions in JSON format.

Each question should have:
- "question": The question text
- "type": Either "multiple_choice" or "short_answer"
- "options": Array of options (for multiple choice)
- "correct_answer": The correct answer

Return ONLY valid JSON array, no other text.

Lesson Content:
$pdfContent

Generate $numQuestions questions now:
PROMPT;
    }

    /**
     * Call Google Gemini API.
     */
    private function callGeminiAPI(string $prompt): string
    {
        $apiKey = config('services.gemini.key');
        
        if (!$apiKey) {
            throw new \Exception('Gemini API key not configured');
        }
        
        try {
            // Using Google's Generative AI REST API
            $response = Http::post('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' . $apiKey, [
                'contents' => [
                    [
                        'parts' => [
                            [
                                'text' => $prompt,
                            ]
                        ]
                    ]
                ]
            ]);

            return $response->json()['candidates'][0]['content']['parts'][0]['text'] ?? '';
        } catch (\Exception $e) {
            Log::error('Gemini API Call Failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /**
     * Parse and validate Gemini's JSON response.
     */
    private function parseGeminiResponse(string $response): array
    {
        try {
            // Extract JSON from response (Gemini might add extra text)
            preg_match('/\[.*\]/s', $response, $matches);
            $jsonStr = $matches[0] ?? $response;
            
            $questions = json_decode($jsonStr, true);
            
            if (!is_array($questions)) {
                throw new \Exception('Invalid JSON structure from Gemini');
            }

            return $questions;
        } catch (\Exception $e) {
            Log::error('Failed to parse Gemini response', ['error' => $e->getMessage()]);
            return [];
        }
    }

    /**
     * Get all AI-generated quizzes.
     */
    public function getAiQuizzes()
    {
        $quizzes = Quiz::where('ai_generated', true)
            ->where('teacher_id', Auth::id())
            ->with('classModel')
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $quizzes,
        ]);
    }
}
