<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SyncQueue extends Model
{
    use HasFactory;

    protected $table = 'sync_queue';

    protected $fillable = [
        'user_id',
        'entity_type',
        'entity_id',
        'action',
        'data',
        'status',
        'error_message',
        'sync_attempts',
        'last_attempt_at',
    ];

    protected $casts = [
        'data' => 'array',
        'sync_attempts' => 'integer',
        'last_attempt_at' => 'datetime',
    ];

    /**
     * Get the user this sync record belongs to.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Mark this sync item as successfully synced.
     */
    public function markSynced(): void
    {
        $this->update([
            'status' => 'synced',
            'sync_attempts' => $this->sync_attempts + 1,
            'last_attempt_at' => now(),
        ]);
    }

    /**
     * Mark this sync item as failed.
     */
    public function markFailed(string $errorMessage = null): void
    {
        $this->update([
            'status' => 'failed',
            'error_message' => $errorMessage,
            'sync_attempts' => $this->sync_attempts + 1,
            'last_attempt_at' => now(),
        ]);
    }
}
