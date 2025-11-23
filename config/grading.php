<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Grading Strategies Configuration
    |--------------------------------------------------------------------------
    | Defines different grading systems supported by Savannah LMS
    | ACAD-001: Polymorphic Gradebook
    */

    'strategies' => [
        'cbc_rubric' => [
            'name' => 'CBC Rubric',
            'type' => 'rubric',
            'description' => 'Competency-Based Curriculum (Kenya)',
            'levels' => [
                'exceeding' => 'Exceeding',
                'meeting' => 'Meeting',
                'approaching' => 'Approaching',
                'below' => 'Below',
            ],
        ],
        'igcse_percentage' => [
            'name' => 'IGCSE Percentage',
            'type' => 'percentage',
            'description' => 'International General Certificate of Secondary Education',
            'scale' => [0, 100],
            'grade_mapping' => [
                'A*' => 90,
                'A' => 80,
                'B' => 70,
                'C' => 60,
                'D' => 50,
                'E' => 40,
                'F' => 30,
                'G' => 20,
                'U' => 0,
            ],
        ],
        'university_grade' => [
            'name' => 'University Grade',
            'type' => 'letter_grade',
            'description' => 'International University Grading',
            'grades' => ['A', 'B', 'C', 'D', 'E', 'F'],
            'gpa_scale' => 4.0,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Default Grading Strategy
    |--------------------------------------------------------------------------
    */
    'default' => 'cbc_rubric',

];
