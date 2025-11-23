<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Assessment extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_id',
        'grading_strategy_id',
        'teacher_id',
        'subject',
        'title',
        'description',
        'assessment_date',
        'grades',
    ];

    protected $casts = [
        'grades' => 'array',
        'assessment_date' => 'date',
    ];

    /**
     * Get the class this assessment belongs to.
     */
    public function classModel(): BelongsTo
    {
        return $this->belongsTo(ClassModel::class, 'class_id');
    }

    /**
     * Get the teacher who created this assessment.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /**
     * Get the grading strategy for this assessment.
     */
    public function gradingStrategy(): BelongsTo
    {
        return $this->belongsTo(GradingStrategy::class);
    }
}
