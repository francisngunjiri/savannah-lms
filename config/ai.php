<?php

return [

    /*
    |--------------------------------------------------------------------------
    | AI Service Configuration
    |--------------------------------------------------------------------------
    | AI-001: AI Assistant (Gemini)
    */

    'providers' => [
        'gemini' => [
            'enabled' => env('GEMINI_ENABLED', true),
            'api_key' => env('GEMINI_API_KEY'),
            'model' => env('GEMINI_MODEL', 'gemini-pro'),
            'base_url' => 'https://generativelanguage.googleapis.com/v1beta',
        ],
    ],

    /*
    | Default AI provider
    */
    'default' => env('AI_DEFAULT_PROVIDER', 'gemini'),

    /*
    | Maximum file size for PDF uploads (in MB)
    */
    'max_pdf_size' => env('AI_MAX_PDF_SIZE', 10),

    /*
    | Default number of questions to generate
    */
    'default_questions' => env('AI_DEFAULT_QUESTIONS', 10),

    /*
    | Question types that can be generated
    */
    'question_types' => [
        'multiple_choice',
        'short_answer',
        'true_false',
        'essay',
    ],

    /*
    | Storage path for uploaded PDFs
    */
    'pdf_storage_path' => env('AI_PDF_STORAGE_PATH', 'lesson-pdfs'),

];
