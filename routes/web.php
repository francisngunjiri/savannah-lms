<?php

use Illuminate\Support\Facades\Route;

// Serve SPA for all routes - React Router handles client-side routing
Route::get('{path?}', function () {
    return view('spa');
})->where('path', '.*')->name('spa');

require __DIR__.'/settings.php';
