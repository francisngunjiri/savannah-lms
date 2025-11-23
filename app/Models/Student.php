<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Student extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     * @var array<int, string>
     */
    protected $fillable = [
        'guardian_id', // Link to the Guardian model
        'school_id',   // Link to the School model
        'first_name',
        'last_name',
        'admission_number',
        'class_id',
        'current_fee_balance',
    ];
    
    /**
     * Get the guardian that owns the student.
     * This relationship is CRITICAL for dispatching SMS notifications (Comms).
     */
    public function guardian(): BelongsTo
    {
        // Links back to the Guardian model (which implements Notifiable)
        return $this->belongsTo(Guardian::class);
    }

    /**
     * Get the school this student belongs to.
     */
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Get the class this student is in.
     */
    public function classModel(): BelongsTo
    {
        return $this->belongsTo(ClassModel::class, 'class_id');
    }

    /**
     * Get all attendance records for this student.
     */
    public function attendanceRecords()
    {
        return $this->hasMany(AttendanceRecord::class);
    }
}