<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApiLog extends Model
{
    use HasFactory;

    protected $table = 'api_logs';

    protected $fillable = [
        'user_id',
        'endpoint',
        'method',
        'status_code',
        'request_payload',
        'response_payload',
        'response_time_ms',
        'ip_address',
    ];

    protected $casts = [
        'request_payload' => 'array',
        'response_payload' => 'array',
        'response_time_ms' => 'integer',
    ];

    /**
     * Get the user who made this API call.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }

    /**
     * Scope to get slow queries (>200ms per SRS NFRs).
     */
    public function scopeSlow($query)
    {
        return $query->where('response_time_ms', '>', 200);
    }

    /**
     * Scope to get failed requests (non-2xx status codes).
     */
    public function scopeFailed($query)
    {
        return $query->where('status_code', '>=', 400);
    }
}
