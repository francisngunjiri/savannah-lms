<?php

namespace App\Http\Controllers;

use App\Models\ApiLog;
use App\Models\PaymentTransaction;
use App\Models\School;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * SchoolAdminController
 * Admin dashboard and reporting endpoints
 * "Who hasn't paid?" "Which class is failing?"
 */
class SchoolAdminController extends Controller
{
    /**
     * Get school overview dashboard.
     */
    public function getDashboard($schoolId)
    {
        $school = School::findOrFail($schoolId);

        $stats = [
            'total_students' => $school->students()->count(),
            'total_classes' => $school->classes()->count(),
            'outstanding_fees' => $school->students()
                ->where('current_fee_balance', '>', 0)
                ->sum('current_fee_balance'),
            'students_not_paid' => $school->students()
                ->where('current_fee_balance', '>', 0)
                ->count(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => [
                'school' => $school,
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * Get list of students with outstanding fees.
     */
    public function getOutstandingFees($schoolId)
    {
        $students = Student::where('school_id', $schoolId)
            ->where('current_fee_balance', '>', 0)
            ->with('guardian', 'school')
            ->orderBy('current_fee_balance', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $students,
            'total_outstanding' => $students->sum('current_fee_balance'),
        ]);
    }

    /**
     * Get class performance report.
     */
    public function getClassPerformance($schoolId, $classId)
    {
        $class = \App\Models\ClassModel::where('school_id', $schoolId)
            ->findOrFail($classId);

        $assessments = $class->assessments()
            ->with(['teacher', 'gradingStrategy'])
            ->latest()
            ->get();

        // Aggregate class performance
        $performance = [
            'class' => $class,
            'assessments_count' => $assessments->count(),
            'average_assessment_score' => $this->calculateAverageScore($assessments),
            'latest_assessments' => $assessments->take(5),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $performance,
        ]);
    }

    /**
     * Get payment reconciliation report.
     */
    public function getPaymentReconciliation($schoolId, Request $request)
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $transactions = PaymentTransaction::whereHas('guardian.students', function ($query) use ($schoolId) {
            $query->where('school_id', $schoolId);
        })
            ->when($startDate, fn($q) => $q->where('transaction_date', '>=', $startDate))
            ->when($endDate, fn($q) => $q->where('transaction_date', '<=', $endDate))
            ->with('guardian')
            ->get();

        $stats = [
            'total_transactions' => $transactions->count(),
            'successful_transactions' => $transactions->where('status', 'completed')->count(),
            'failed_transactions' => $transactions->where('status', 'failed')->count(),
            'total_amount_collected' => $transactions->where('status', 'completed')->sum('amount'),
            'pending_amount' => $transactions->where('status', 'pending')->sum('amount'),
        ];

        return response()->json([
            'status' => 'success',
            'data' => [
                'transactions' => $transactions,
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * Get API performance logs (for NFR: Performance 200ms).
     */
    public function getApiPerformance(Request $request)
    {
        $slowRequests = ApiLog::slow()
            ->latest()
            ->limit(20)
            ->get();

        $averageResponseTime = ApiLog::avg('response_time_ms');

        return response()->json([
            'status' => 'success',
            'data' => [
                'average_response_time_ms' => round($averageResponseTime, 2),
                'slow_requests_count' => ApiLog::slow()->count(),
                'slow_requests' => $slowRequests,
            ],
        ]);
    }

    /**
     * Helper: Calculate average score from assessments.
     */
    private function calculateAverageScore($assessments)
    {
        $totalScore = 0;
        $count = 0;

        foreach ($assessments as $assessment) {
            if (!empty($assessment->grades) && is_array($assessment->grades)) {
                foreach ($assessment->grades as $grade) {
                    $totalScore += (float)$grade;
                    $count++;
                }
            }
        }

        return $count > 0 ? round($totalScore / $count, 2) : 0;
    }
}
