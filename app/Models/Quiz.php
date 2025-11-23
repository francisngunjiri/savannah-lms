<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Quiz extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_id',
        'teacher_id',
        'title',
        'description',
        'questions',
        'total_questions',
        'ai_generated',
        'source_file_path',
    ];

    protected $casts = [
        'questions' => 'array',
        'total_questions' => 'integer',
        'ai_generated' => 'boolean',
    ];

    /**
     * Get the class this quiz belongs to.
     */
    public function classModel(): BelongsTo
    {
        return $this->belongsTo(ClassModel::class, 'class_id');
    }

    /**
     * Get the teacher who created this quiz.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /**
     * Parse questions from JSON and return array of question objects.
     */
    public function getQuestionsArray()
    {
        return is_array($this->questions) ? $this->questions : json_decode($this->questions, true);
    }
}
