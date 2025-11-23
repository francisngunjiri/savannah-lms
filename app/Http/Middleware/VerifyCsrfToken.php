<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        // CRITICAL: Add the login route here so Postman can access it without a token.
        'login', 
        
        // Also ensure the M-Pesa callback is excluded, as it's an external webhook
        'mpesa/callback', 
    ];
}