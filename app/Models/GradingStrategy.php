<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GradingStrategy extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'type',
        'config',
    ];

    protected $casts = [
        'config' => 'array',
    ];

    /**
     * Get all assessments using this grading strategy.
     */
    public function assessments()
    {
        return $this->hasMany(Assessment::class);
    }
}
