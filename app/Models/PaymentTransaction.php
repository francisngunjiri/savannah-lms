<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'guardian_id',
        'amount',
        'mpesa_receipt_number',
        'status',
        'phone_number',
        'callback_response',
        'transaction_date',
    ];

    protected $casts = [
        'amount' => 'float',
        'callback_response' => 'array',
        'transaction_date' => 'datetime',
    ];

    /**
     * Get the guardian who made this payment.
     */
    public function guardian(): BelongsTo
    {
        return $this->belongsTo(Guardian::class);
    }

    /**
     * Check if payment was successful.
     */
    public function isSuccessful(): bool
    {
        return $this->status === 'completed';
    }
}
