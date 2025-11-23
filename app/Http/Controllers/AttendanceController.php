<?php

namespace App\Http\Controllers;

use App\Models\Guardian; // Using the Guardian model
use App\Models\Student; // Assuming you have a Student model
use App\Notifications\AbsenteeismNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AttendanceController extends Controller
{
    /**
     * Records a student's attendance status and triggers an SMS if absent.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function recordAttendance(Request $request)
    {
        // 1. Validate the incoming request data
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'status' => 'required|in:present,absent,late',
            'class_id' => 'required|exists:classes,id',
            // ... other attendance fields
        ]);
        
        $student = Student::find($request->student_id);
        
        // 2. Placeholder: Save the attendance record to the database
        // AttendanceRecord::create([
        //     'student_id' => $student->id,
        //     'status' => $request->status,
        //     'date' => now()->toDateString(),
        // ]);

        // 3. Trigger SMS if the status is 'absent'
        if ($request->status === 'absent') {
            
            // Assuming the Student model has a relationship to the Guardian model (e.g., belongsTo)
            $guardian = $student->guardian; 

            if ($guardian) {
                // Get necessary details for the SMS
                $studentName = $student->first_name . ' ' . $student->last_name;
                // Assuming you can get the class name from the $request or $student relationship
                $className = '8B'; 
                $today = now()->format('Y-m-d');
                
                try {
                    // Dispatch the notification to the Guardian model instance
                    $guardian->notify(new AbsenteeismNotification($studentName, $className, $today));
                    
                    return response()->json([
                        'status' => 'success',
                        'message' => "Attendance recorded as ABSENT. Guardian notification queued."
                    ]);

                } catch (\Exception $e) {
                    Log::error("Failed to notify guardian of absence: " . $e->getMessage());
                    return response()->json([
                        'status' => 'warning',
                        'message' => "Attendance recorded as ABSENT, but notification failed to queue."
                    ]);
                }
            }
        }
        
        return response()->json([
            'status' => 'success',
            'message' => "Attendance recorded as {$request->status}."
        ]);
    }
}