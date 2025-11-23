<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'email',
        'phone_number',
        'address',
        'county',
        'curriculum_type',
        'total_students',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'total_students' => 'integer',
    ];

    /**
     * Get all classes in this school.
     */
    public function classes(): HasMany
    {
        return $this->hasMany(ClassModel::class);
    }

    /**
     * Get all students in this school.
     */
    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }
}
