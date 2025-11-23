<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Sync Configuration
    |--------------------------------------------------------------------------
    | CORE-002: Offline-First Synchronization
    */

    'offline_enabled' => env('SYNC_OFFLINE_ENABLED', true),

    /*
    | Days of lessons/assignments to download for offline access
    */
    'offline_sync_days' => env('SYNC_OFFLINE_DAYS', 7),

    /*
    | Maximum retry attempts before marking sync as failed
    */
    'max_sync_retries' => env('SYNC_MAX_RETRIES', 3),

    /*
    | Queue for sync operations
    */
    'queue' => env('SYNC_QUEUE', 'default'),

    /*
    | Supported entity types for sync
    */
    'entity_types' => [
        'assessment',
        'attendance',
        'quiz_response',
        'student_submission',
        'grade',
    ],

    /*
    | Actions allowed for sync
    */
    'actions' => ['create', 'update', 'delete'],

    /*
    | Sync timeout in minutes
    */
    'timeout_minutes' => env('SYNC_TIMEOUT_MINUTES', 30),

];
